import { Box, useTheme } from 'native-base';
import React from 'react';
import { Avatar, Text } from 'react-native-paper';
import EditIcon from 'react-native-template/assets/icons/edit.svg';
import { Button } from 'react-native-template/src/components';
import { ButtonKind, ButtonSize } from 'react-native-template/src/types/button';

import { Account, Nullable } from '../../../types';

import { useProfileInfoStyles } from './profile-info-section.styles';

interface ProfileInfoSectionProps {
  accountDetails: Nullable<Account>;
  handleEditProfilePress: () => void;
}

const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({
  accountDetails,
  handleEditProfilePress,
}) => {
  const theme = useTheme();
  const styles = useProfileInfoStyles();

  return (
    <Box alignItems="center">
      <Box>
        <Avatar.Text
          label={accountDetails?.initials() || '?'}
          labelStyle={styles.avatarText}
          size={48}
          style={styles.avatar}
        />
      </Box>
      <Box
        borderRadius="full"
        p={1}
        flexDirection="row"
        alignItems="center"
        justifyContent={'center'}
      >
        <Text variant="headlineSmall" style={styles.name}>
          {accountDetails?.displayName()}
        </Text>
        <Button onClick={handleEditProfilePress} kind={ButtonKind.LINK} size={ButtonSize.COMPACT}>
          <EditIcon width={20} height={20} fill={theme.colors.primary['500']} />
        </Button>
      </Box>
      <Text style={styles.phoneNumber}>{accountDetails?.phoneNumber.getFormattedPhoneNumber()}</Text>
    </Box>
  );
};

export default ProfileInfoSection;
