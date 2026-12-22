require_relative './firebase_distribution_service'

# Builds the preview app for a pull request, uploads it to Firebase App Distribution and sends it
# to the tester group.
#
# Each release's notes start with "PR #<number>: <title>", which is how later pushes and the
# cleanup on close find the pull request's releases. The pull request's older releases are deleted
# only after the new one is out, so a failed build leaves the previous preview installable, and
# that delete is best effort: the new build is already with testers, and the cleanup on close
# removes anything left over.
#
# @param pr_number [String] The pull request number
# @param pr_title [String] The pull request title
# @param commit_sha [String] The commit the build was made from
# @param project_number [String] Firebase project number
# @param app_id [String] Firebase app ID
# @param tester_group [String] Alias of the tester group that gets the release
# @param service_account_path [String] Path to the GCP service account JSON key
def firebase_pr_deploy(pr_number:, pr_title:, commit_sha:, project_number:, app_id:, tester_group:, service_account_path:)
  firebase = FirebaseDistributionService.new(
    project_number: project_number,
    app_id: app_id,
    service_account_path: service_account_path
  )

  old_releases = firebase.fetch_releases_by_pr_number(pr_number)

  version_info = firebase.build_apk
  operation_name = firebase.upload_apk(version_info[:apk_path])
  release_name = firebase.poll_for_release(operation_name)
  # Firebase returns the existing release when it already has this exact binary (a re-run, or a push
  # that didn't change the app), and that release must not be deleted as one of the older ones.
  old_releases -= [release_name]
  release = firebase.add_release_notes(
    release_name,
    pr_number: pr_number,
    pr_title: pr_title,
    commit_sha: commit_sha,
    version_info: version_info
  )
  firebase.distribute(release_name, tester_group)

  testing_uri = release.fetch("testingUri")
  UI.success("✅ Testers can install the preview from #{testing_uri}")
  output_path = ENV["GITHUB_OUTPUT"]
  File.write(output_path, "testing_uri=#{testing_uri}\n", mode: "a") if output_path

  return if old_releases.empty?

  UI.message("🧹 Deleting #{old_releases.size} earlier release(s) for PR ##{pr_number}...")
  begin
    firebase.delete_releases(old_releases)
  rescue StandardError => e
    UI.important("⚠️ Couldn't delete the earlier release(s) for PR ##{pr_number}: #{e.message}")
  end
end
