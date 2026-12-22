require 'uri'
require 'net/http'
require 'json'
require 'time'
require 'fastlane'

include Fastlane

# Provides an interface to Firebase App Distribution for PR-based preview workflows.
# This class wraps core functionality:
# - Authenticate via gcloud
# - Build APKs (optimized for CI)
# - Upload APKs to Firebase App Distribution
# - Attach PR metadata and release notes to releases
# - Clean up preview releases associated with closed PRs
# Intended to support short-lived PR preview releases, not production deployments.
class FirebaseDistributionService
  # @param project_number [String] Firebase project number
  # @param app_id [String] Firebase App Distribution app ID
  # @param service_account_path [String] Path to GCP service account JSON
  def initialize(project_number:, app_id:, service_account_path:)
    @project_number = project_number
    @app_id = app_id
    @service_account_path = service_account_path

    @http = Net::HTTP.new("firebaseappdistribution.googleapis.com", 443)
    @http.use_ssl = true

    authenticate
  end

  # Authenticates using the provided service account key via gcloud.
  # This sets up a short-lived access token for API interactions.
  def authenticate
    Actions.sh("gcloud auth activate-service-account --key-file='#{@service_account_path}'")
    @access_token = Actions.sh("gcloud auth print-access-token", log: false).strip
    UI.message("✅ Authenticated with service account")
  end

  # Every preview build has the same version code. Android refuses only a lower code than the
  # installed one, so testers can switch between pull requests' builds in either direction.
  PREVIEW_VERSION_CODE = 1

  # Builds a release APK of the preview flavor, signed with the preview keystore.
  # The version name comes from package.json; the version code is PREVIEW_VERSION_CODE.
  # Optimizations:
  # - Daemon disabled (stateless)
  # - Limited workers to reduce memory use
  def build_apk
    # Read package.json
    package_json_path = File.expand_path("../../../package.json", __dir__)
    UI.user_error!("❌ package.json not found at #{package_json_path}") unless File.exist?(package_json_path)

    package_json = JSON.parse(File.read(package_json_path))
    version = package_json["version"]
    UI.user_error!("❌ Version not found in package.json") unless version

    version_code = PREVIEW_VERSION_CODE

    ENV["GRADLE_OPTS"] = "-Xmx6g -XX:MaxMetaspaceSize=2g -Dfile.encoding=UTF-8"

    UI.message("🔨 Building APK with Gradle...")

    # Preview builds should use the preview flavor so installs can coexist with production.
    # Allow overrides for forks that rename flavors or use a different preview variant.
    # ANDROID_PREVIEW_FLAVOR is optional and can be passed from github secrets to workflows.
    # If ANDROID_PREVIEW_FLAVOR is available as ENV we will use it, otherwise default is preview
    # More about build variants and flavours : https://developer.android.com/build/build-variants
    preview_flavor = ENV.fetch("ANDROID_PREVIEW_FLAVOR", "preview")
    flavor_task = android_flavor_task_name(preview_flavor)

    Actions::GradleAction.run(
      gradle_path: "./gradlew",
      task: "assemble#{flavor_task}Release",
      project_dir: File.expand_path("../../", __dir__),
      properties: {
        "android.injected.signing.store.file" => ENV.fetch("ANDROID_PREVIEW_KEYSTORE_FILE"),
        "android.injected.signing.store.password" => ENV.fetch("ANDROID_PREVIEW_KEYSTORE_PASSWORD"),
        "android.injected.signing.key.alias" => ENV.fetch("ANDROID_PREVIEW_KEY_ALIAS"),
        "android.injected.signing.key.password" => ENV.fetch("ANDROID_PREVIEW_KEY_PASSWORD"),
        # Let Gradle daemon/config cache speed up repeat builds within the job
        "org.gradle.daemon" => "true",
        # Align workers to runner cores to avoid thrash on 2-core GitHub runners
        "org.gradle.workers.max" => "2",
        "versionName" => version,
        "versionCode" => version_code
      },
      print_command: true,
      print_command_output: true
    )

    apk = apk_path(preview_flavor)
    UI.user_error!("❌ APK not found at #{apk}") unless File.exist?(apk)
    UI.success("✅ APK built successfully: #{File.size(apk)} bytes")

    { version: version, version_code: version_code, apk_path: apk }
  end


  # Uploads an APK file to Firebase App Distribution.
  # @param apk_path [String] Absolute path to the APK file
  # @return [String] Operation name used for polling the release
  def upload_apk(apk_path)
    uri = URI("https://firebaseappdistribution.googleapis.com/upload/v1/projects/#{@project_number}/apps/#{@app_id}/releases:upload")
    apk_data = File.binread(apk_path)

    request = Net::HTTP::Post.new(uri).tap do |req|
      req["Authorization"] = "Bearer #{@access_token}"
      req["X-Goog-Upload-Protocol"] = "raw"
      req["X-Goog-Upload-File-Name"] = File.basename(apk_path)
      req.body = apk_data
    end

    response = @http.request(request)
    UI.message("📤 APK uploaded to Firebase")

    unless [200, 201].include?(response.code.to_i)
      UI.user_error!("❌ Upload failed: #{response.code} - #{response.body}")
    end

    JSON.parse(response.body)["name"]
  end

  # Polls the Firebase API until the uploaded APK is processed into a release.
  # Firebase requires polling the long-running operation returned from upload.
  # @param operation_name [String] Operation returned from upload_apk
  # @param max_tries [Integer] Maximum number of polling attempts (default: 10)
  # @return [String] The resulting Firebase release name
  def poll_for_release(operation_name, max_tries: 10)
    uri = URI("https://firebaseappdistribution.googleapis.com/v1/#{operation_name}")

    max_tries.times do |attempt|
      sleep(3)

      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@access_token}"

      response = @http.request(request)

      if response.code.to_i == 200
        result = JSON.parse(response.body)
        release = result.dig("response", "release", "name")
        return release if result["done"] && release
      end

      UI.message("⏳ Waiting for Firebase release... Attempt #{attempt + 1}")
    end

    UI.user_error!("❌ Timeout waiting for Firebase release")
  end

  # Sets the release notes testers see. The first line, "PR #<number>: <title>", is what
  # fetch_releases_by_pr_number matches on.
  # @param release_name [String] Firebase release resource name (e.g. projects/*/apps/*/releases/*)
  # @param pr_number [String] Associated pull request number
  # @param pr_title [String] Pull request title
  # @param commit_sha [String] Commit the build was made from
  # @param version_info [Hash] Version info from build_apk (includes :version and :version_code)
  # @return [Hash] The updated release, including its testingUri
  def add_release_notes(release_name, pr_number:, pr_title:, commit_sha:, version_info:)
    uri = URI("https://firebaseappdistribution.googleapis.com/v1/#{release_name}")

    notes = <<~NOTES.strip
      #{pr_release_prefix(pr_number)} #{pr_title}
      Commit: #{commit_sha[0, 7]}
      Version: #{version_info[:version]} (#{version_info[:version_code]})
    NOTES

    request = Net::HTTP::Patch.new(uri)
    request["Authorization"] = "Bearer #{@access_token}"
    request["Content-Type"] = "application/json"
    request.body = { releaseNotes: { text: notes } }.to_json

    response = @http.request(request)

    UI.user_error!("❌ Failed to patch release: #{response.code} - #{response.body}") unless response.code.to_i == 200
    UI.message("✅ Release notes added for PR ##{pr_number} (Version: #{version_info[:version]})")
    JSON.parse(response.body)
  end

  # Sends a release to a tester group, which emails its testers and lists it in App Tester.
  # @param release_name [String] Firebase release resource name
  # @param group_alias [String] Alias of the tester group
  def distribute(release_name, group_alias)
    uri = URI("https://firebaseappdistribution.googleapis.com/v1/#{release_name}:distribute")

    request = Net::HTTP::Post.new(uri)
    request["Authorization"] = "Bearer #{@access_token}"
    request["Content-Type"] = "application/json"
    request.body = { groupAliases: [group_alias] }.to_json

    response = @http.request(request)

    UI.user_error!("❌ Failed to distribute release: #{response.code} - #{response.body}") unless response.code.to_i == 200
    UI.message("✅ Release sent to tester group '#{group_alias}'")
  end

  # Fetches every Firebase release and keeps the ones made for a specific PR: those whose notes
  # start with "PR #<number>:". The colon keeps PR #35 from matching PR #354.
  # @param pr_number [String] PR number to match in release notes
  # @return [Array<String>] Firebase release resource names
  def fetch_releases_by_pr_number(pr_number)
    prefix = pr_release_prefix(pr_number)
    names = []
    page_token = nil

    loop do
      uri = URI("https://firebaseappdistribution.googleapis.com/v1/projects/#{@project_number}/apps/#{@app_id}/releases")
      uri.query = URI.encode_www_form({ pageSize: 100, pageToken: page_token }.compact)

      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@access_token}"

      response = @http.request(request)
      UI.user_error!("❌ Failed to fetch releases: #{response.code} - #{response.body}") unless response.code.to_i == 200

      body = JSON.parse(response.body)
      (body["releases"] || []).each do |release|
        names << release["name"] if release.dig("releaseNotes", "text").to_s.start_with?(prefix)
      end

      page_token = body["nextPageToken"]
      break if page_token.to_s.empty?
    end

    names
  end

  # Deletes one or more Firebase releases by resource name.
  # Used in PR cleanup flow to remove temporary preview builds.
  # @param release_names [Array<String>] List of release resource names
  def delete_releases(release_names)
    uri = URI("https://firebaseappdistribution.googleapis.com/v1/projects/#{@project_number}/apps/#{@app_id}/releases:batchDelete")

    request = Net::HTTP::Post.new(uri)
    request["Authorization"] = "Bearer #{@access_token}"
    request["Content-Type"] = "application/json"
    request.body = { names: release_names }.to_json

    response = @http.request(request)

    UI.message("✅ Deleted releases: #{release_names.join(', ')}")
    UI.message("Response: #{response.body}")
  end

  private

  def pr_release_prefix(pr_number)
    "PR ##{pr_number}:"
  end

  # Returns the expected release APK path.
  def apk_path(flavor)
    # APK output path follows the flavor name for assemble<Flavor>Release.
    File.expand_path("../../app/build/outputs/apk/#{flavor}/release/app-#{flavor}-release.apk", __dir__)
  end

  def android_flavor_task_name(flavor)
    # Ensure Gradle task naming matches the flavor (e.g., qa -> Qa, production -> Production).
    flavor.split(/[^a-zA-Z0-9]/).map(&:capitalize).join
  end
end
