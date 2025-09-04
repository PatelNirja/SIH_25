import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaUser, 
  FaEdit, 
  FaSave, 
  FaTimes,
  FaEnvelope,
  FaGraduationCap,
  FaSchool,
  FaTrophy,
  FaLeaf,
  FaTree,
  FaMedal,
  FaCog,
  FaLock
} from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { badgesAPI, analyticsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import BadgeShowcase from '../components/BadgeShowcase';
import ProgressRing from '../components/ProgressRing';

const ProfileContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 1rem;
`;

const ProfileCard = styled(motion.div)`
  max-width: 1000px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 2rem;
  padding: 3rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);

  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

const Avatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: 700;
  color: white;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
  }
`;

const UserInfo = styled.div`
  flex: 1;
`;

const UserName = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const UserRole = styled.div`
  font-size: 1.2rem;
  opacity: 0.8;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const UserEmail = styled.div`
  font-size: 1rem;
  opacity: 0.7;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const EditButton = styled.button`
  background: linear-gradient(45deg, #4ade80, #22c55e);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);
  }
`;

const ProfileContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const Section = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #4ade80;
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;

  &::placeholder {
    color: rgba(255, 255, 255, 0.6);
  }

  &:focus {
    outline: none;
    border-color: #4ade80;
    box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.1);
  }
`;

const Select = styled.select`
  padding: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #4ade80;
    box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.1);
  }

  option {
    background: #1f2937;
    color: white;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const SaveButton = styled.button`
  background: linear-gradient(45deg, #4ade80, #22c55e);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const ChangePasswordButton = styled.button`
  background: linear-gradient(45deg, #fbbf24, #f59e0b);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(251, 191, 36, 0.3);
  }
`;

function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      grade: user?.grade || '',
      email: user?.email || ''
    }
  });

  const { data: userStats } = useQuery(
    'userStats',
    () => analyticsAPI.getUserStats(user?.id),
    {
      enabled: !!user,
    }
  );

  const { data: userBadges } = useQuery(
    'userBadges',
    () => badgesAPI.getUserBadges(user?.id),
    {
      enabled: !!user,
    }
  );

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const result = await updateProfile(data);
      if (result.success) {
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  const handleChangePassword = async (data) => {
    setIsLoading(true);
    try {
      const result = await changePassword(data.currentPassword, data.newPassword);
      if (result.success) {
        setIsChangingPassword(false);
        toast.success('Password changed successfully!');
      }
    } catch (error) {
      console.error('Password change error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const stats = userStats?.data || {};
  const badges = userBadges?.data || [];

  return (
    <ProfileContainer>
      <ProfileCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ProfileHeader>
          <Avatar>
            {user?.firstName?.charAt(0) || 'U'}
          </Avatar>
          <UserInfo>
            <UserName>
              {user?.firstName} {user?.lastName}
            </UserName>
            <UserRole>
              <FaGraduationCap />
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </UserRole>
            <UserEmail>
              <FaEnvelope />
              {user?.email}
            </UserEmail>
          </UserInfo>
          <EditButton onClick={() => setIsEditing(!isEditing)}>
            <FaEdit />
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </EditButton>
        </ProfileHeader>

        <ProfileContent>
          <Section>
            <SectionTitle>
              <FaTrophy />
              Your Stats
            </SectionTitle>
            <StatsGrid>
              <StatItem>
                <StatValue>{user?.ecoPoints || 0}</StatValue>
                <StatLabel>Eco Points</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{user?.level || 1}</StatValue>
                <StatLabel>Level</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{user?.totalCo2Saved || 0}</StatValue>
                <StatLabel>CO₂ Saved (kg)</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{badges.length}</StatValue>
                <StatLabel>Badges Earned</StatLabel>
              </StatItem>
            </StatsGrid>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <ProgressRing
                progress={((user?.ecoPoints || 0) % 100)}
                size={120}
                strokeWidth={8}
                color="#4ade80"
                label="Progress to Next Level"
              />
            </div>
          </Section>

          <Section>
            <SectionTitle>
              <FaUser />
              Profile Information
            </SectionTitle>
            
            {isEditing ? (
              <Form onSubmit={handleSubmit(onSubmit)}>
                <FormGroup>
                  <Label>First Name</Label>
                  <Input
                    {...register('firstName', { required: 'First name is required' })}
                    error={errors.firstName}
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Last Name</Label>
                  <Input
                    {...register('lastName', { required: 'Last name is required' })}
                    error={errors.lastName}
                  />
                </FormGroup>

                {user?.role === 'student' && (
                  <FormGroup>
                    <Label>Grade/Class</Label>
                    <Select {...register('grade')}>
                      <option value="">Select Grade</option>
                      <option value="1">Grade 1</option>
                      <option value="2">Grade 2</option>
                      <option value="3">Grade 3</option>
                      <option value="4">Grade 4</option>
                      <option value="5">Grade 5</option>
                      <option value="6">Grade 6</option>
                      <option value="7">Grade 7</option>
                      <option value="8">Grade 8</option>
                      <option value="9">Grade 9</option>
                      <option value="10">Grade 10</option>
                      <option value="11">Grade 11</option>
                      <option value="12">Grade 12</option>
                      <option value="college">College</option>
                      <option value="university">University</option>
                    </Select>
                  </FormGroup>
                )}

                <ButtonGroup>
                  <SaveButton type="submit" disabled={isLoading}>
                    <FaSave />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </SaveButton>
                  <CancelButton type="button" onClick={handleCancel}>
                    <FaTimes />
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </Form>
            ) : (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Name:</strong> {user?.firstName} {user?.lastName}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Email:</strong> {user?.email}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Role:</strong> {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </div>
                {user?.grade && (
                  <div style={{ marginBottom: '1rem' }}>
                    <strong>Grade:</strong> {user?.grade}
                  </div>
                )}
                {user?.schoolName && (
                  <div style={{ marginBottom: '1rem' }}>
                    <strong>School:</strong> {user?.schoolName}
                  </div>
                )}

                <ChangePasswordButton onClick={() => setIsChangingPassword(!isChangingPassword)}>
                  <FaLock />
                  Change Password
                </ChangePasswordButton>
              </div>
            )}
          </Section>
        </ProfileContent>

        <Section style={{ marginTop: '2rem' }}>
          <SectionTitle>
            <FaMedal />
            Your Badges
          </SectionTitle>
          <BadgeShowcase userId={user?.id} limit={12} />
        </Section>
      </ProfileCard>
    </ProfileContainer>
  );
}

export default Profile;
