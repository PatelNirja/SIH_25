import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaLeaf, 
  FaTrophy, 
  FaFire, 
  FaTree, 
  FaRecycle, 
  FaWater,
  FaBolt,
  FaChartLine,
  FaMedal,
  FaStar
} from 'react-icons/fa';

import { useAuth } from '../context/AuthContext';
import { analyticsAPI, challengesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ChallengeCard from '../components/ChallengeCard';
import ProgressRing from '../components/ProgressRing';
import BadgeShowcase from '../components/BadgeShowcase';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 1rem;
`;

const WelcomeSection = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
`;

const WelcomeTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const WelcomeSubtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 1.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.gradient || 'linear-gradient(45deg, #4ade80, #22c55e)'};
  }
`;

const StatIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: ${props => props.color || '#4ade80'};
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ChallengesGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const LevelProgress = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  color: white;
`;

const LevelNumber = styled.div`
  font-size: 3rem;
  font-weight: 700;
  color: #fbbf24;
  margin-bottom: 0.5rem;
`;

const LevelLabel = styled.div`
  font-size: 1rem;
  opacity: 0.8;
  margin-bottom: 1rem;
`;

const NextLevelPoints = styled.div`
  font-size: 0.9rem;
  opacity: 0.7;
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
`;

const ActionButton = styled(motion.button)`
  background: linear-gradient(45deg, #4ade80, #22c55e);
  color: white;
  border: none;
  border-radius: 0.75rem;
  padding: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);
  }
`;

const ActionIcon = styled.div`
  font-size: 1.5rem;
`;

const ActionLabel = styled.div`
  font-size: 0.9rem;
`;

function Dashboard() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  // Fetch dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery(
    'dashboardStats',
    () => analyticsAPI.getDashboardStats(),
    {
      enabled: !!user,
    }
  );

  // Fetch recent challenges
  const { data: challengesData, isLoading: challengesLoading } = useQuery(
    'recentChallenges',
    () => challengesAPI.getChallenges({ limit: 3 }),
    {
      enabled: !!user,
    }
  );

  // Fetch user stats
  const { data: userStats, isLoading: userStatsLoading } = useQuery(
    'userStats',
    () => analyticsAPI.getUserStats(user?.id),
    {
      enabled: !!user,
    }
  );

  if (dashboardLoading || challengesLoading || userStatsLoading) {
    return <LoadingSpinner />;
  }

  const stats = dashboardData?.data || {};
  const challenges = challengesData?.data?.challenges || [];
  const userData = userStats?.data || {};

  // Calculate level progress
  const currentLevel = user?.level || 1;
  const currentPoints = user?.ecoPoints || 0;
  const pointsForNextLevel = currentLevel * 100;
  const progressToNextLevel = ((currentPoints % 100) / 100) * 100;

  const statCards = [
    {
      icon: <FaLeaf />,
      value: user?.ecoPoints || 0,
      label: 'Eco Points',
      color: '#4ade80',
      gradient: 'linear-gradient(45deg, #4ade80, #22c55e)'
    },
    {
      icon: <FaTree />,
      value: user?.totalCo2Saved || 0,
      label: 'CO₂ Saved (kg)',
      color: '#22c55e',
      gradient: 'linear-gradient(45deg, #22c55e, #16a34a)'
    },
    {
      icon: <FaTrophy />,
      value: userData?.badgesEarned || 0,
      label: 'Badges Earned',
      color: '#fbbf24',
      gradient: 'linear-gradient(45deg, #fbbf24, #f59e0b)'
    },
    {
      icon: <FaFire />,
      value: userData?.streakDays || 0,
      label: 'Day Streak',
      color: '#ef4444',
      gradient: 'linear-gradient(45deg, #ef4444, #dc2626)'
    }
  ];

  return (
    <DashboardContainer>
      <WelcomeSection
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <WelcomeTitle>
          Welcome back, {user?.firstName}! 🌱
        </WelcomeTitle>
        <WelcomeSubtitle>
          Ready to make a difference for our planet today?
        </WelcomeSubtitle>
      </WelcomeSection>

      <StatsGrid>
        {statCards.map((stat, index) => (
          <StatCard
            key={index}
            gradient={stat.gradient}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
          >
            <StatIcon color={stat.color}>
              {stat.icon}
            </StatIcon>
            <StatValue>{stat.value.toLocaleString()}</StatValue>
            <StatLabel>{stat.label}</StatLabel>
          </StatCard>
        ))}
      </StatsGrid>

      <ContentGrid>
        <Section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SectionTitle>
            <FaFire /> Today's Challenges
          </SectionTitle>
          <ChallengesGrid>
            {challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                compact
              />
            ))}
          </ChallengesGrid>
        </Section>

        <Section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <SectionTitle>
            <FaMedal /> Your Progress
          </SectionTitle>
          <LevelProgress>
            <LevelNumber>Level {currentLevel}</LevelNumber>
            <LevelLabel>Eco Warrior</LevelLabel>
            <ProgressRing
              progress={progressToNextLevel}
              size={120}
              strokeWidth={8}
              color="#fbbf24"
            />
            <NextLevelPoints>
              {pointsForNextLevel - currentPoints} points to next level
            </NextLevelPoints>
          </LevelProgress>

          <QuickActions>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ActionIcon><FaRecycle /></ActionIcon>
              <ActionLabel>Start Challenge</ActionLabel>
            </ActionButton>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ActionIcon><FaChartLine /></ActionIcon>
              <ActionLabel>View Progress</ActionLabel>
            </ActionButton>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ActionIcon><FaTrophy /></ActionIcon>
              <ActionLabel>Leaderboard</ActionLabel>
            </ActionButton>
          </QuickActions>
        </Section>
      </ContentGrid>

      <Section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <SectionTitle>
          <FaStar /> Recent Badges
        </SectionTitle>
        <BadgeShowcase userId={user?.id} limit={6} />
      </Section>
    </DashboardContainer>
  );
}

export default Dashboard;
