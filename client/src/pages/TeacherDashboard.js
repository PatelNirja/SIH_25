import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaUsers, 
  FaTrophy, 
  FaLeaf, 
  FaTree,
  FaChartLine,
  FaGraduationCap,
  FaEye,
  FaEdit,
  FaPlus,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaSchool
} from 'react-icons/fa';

import { analyticsAPI, challengesAPI, modulesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const TeacherContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 1rem;
`;

const Header = styled(motion.div)`
  text-align: center;
  margin-bottom: 3rem;
  color: white;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #8b5cf6, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const StatCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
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
    background: ${props => props.gradient || 'linear-gradient(45deg, #8b5cf6, #7c3aed)'};
  }
`;

const StatIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: ${props => props.color || '#8b5cf6'};
`;

const StatValue = styled.div`
  font-size: 2.5rem;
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

const Table = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.75rem;
  align-items: center;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const TableCell = styled.div`
  color: white;
  font-size: 0.9rem;
`;

const StatusBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => {
    switch (props.status) {
      case 'verified': return 'linear-gradient(45deg, #4ade80, #22c55e)';
      case 'rejected': return 'linear-gradient(45deg, #ef4444, #dc2626)';
      case 'pending': return 'linear-gradient(45deg, #fbbf24, #f59e0b)';
      default: return 'rgba(255, 255, 255, 0.1)';
    }
  }};
  color: white;
`;

const ActionButton = styled.button`
  background: ${props => props.variant === 'approve' 
    ? 'linear-gradient(45deg, #4ade80, #22c55e)' 
    : props.variant === 'reject'
    ? 'linear-gradient(45deg, #ef4444, #dc2626)'
    : props.variant === 'primary'
    ? 'linear-gradient(45deg, #8b5cf6, #7c3aed)'
    : 'rgba(255, 255, 255, 0.1)'
  };
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: rgba(255, 255, 255, 0.6);
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 1.1rem;
`;

const QuickActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActionCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }
`;

const ActionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: white;
`;

const ActionDescription = styled.p`
  font-size: 0.9rem;
  opacity: 0.8;
  margin-bottom: 1rem;
`;

function TeacherDashboard() {
  const { data: dashboardStats, isLoading: statsLoading } = useQuery(
    'teacherDashboardStats',
    () => analyticsAPI.getDashboardStats()
  );

  const { data: pendingChallenges, isLoading: challengesLoading } = useQuery(
    'teacherPendingChallenges',
    () => challengesAPI.getChallenges({ status: 'completed', limit: 10 })
  );

  const { data: modulesData, isLoading: modulesLoading } = useQuery(
    'teacherModules',
    () => modulesAPI.getModules({ limit: 10 })
  );

  if (statsLoading || challengesLoading || modulesLoading) {
    return <LoadingSpinner text="Loading teacher dashboard..." />;
  }

  const stats = dashboardStats?.data || {};
  const challenges = pendingChallenges?.data?.challenges || [];
  const modules = modulesData?.data || [];

  const statCards = [
    {
      icon: <FaUsers />,
      value: stats.studentsInSchool || 0,
      label: 'My Students',
      color: '#8b5cf6',
      gradient: 'linear-gradient(45deg, #8b5cf6, #7c3aed)'
    },
    {
      icon: <FaLeaf />,
      value: stats.challengesCompleted || 0,
      label: 'Challenges Completed',
      color: '#4ade80',
      gradient: 'linear-gradient(45deg, #4ade80, #22c55e)'
    },
    {
      icon: <FaTrophy />,
      value: stats.schoolRank || 0,
      label: 'School Rank',
      color: '#fbbf24',
      gradient: 'linear-gradient(45deg, #fbbf24, #f59e0b)'
    },
    {
      icon: <FaTree />,
      value: stats.schoolCo2Saved || 0,
      label: 'School CO₂ Saved (kg)',
      color: '#22c55e',
      gradient: 'linear-gradient(45deg, #22c55e, #16a34a)'
    }
  ];

  return (
    <TeacherContainer>
      <Header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Title>Teacher Dashboard</Title>
        <Subtitle>
          Monitor your students' progress and manage environmental learning activities
        </Subtitle>
      </Header>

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
            <FaClock />
            Pending Verifications
          </SectionTitle>
          {challenges.length === 0 ? (
            <EmptyState>
              <EmptyIcon>✅</EmptyIcon>
              <EmptyText>No pending verifications</EmptyText>
            </EmptyState>
          ) : (
            <Table>
              <TableHeader>
                <div>Challenge</div>
                <div>Student</div>
                <div>Status</div>
                <div>Actions</div>
              </TableHeader>
              {challenges.map((challenge) => (
                <TableRow key={challenge.id}>
                  <TableCell>{challenge.title}</TableCell>
                  <TableCell>{challenge.user_name || 'Unknown'}</TableCell>
                  <TableCell>
                    <StatusBadge status={challenge.status}>
                      {challenge.status === 'pending' && <FaClock />}
                      {challenge.status === 'verified' && <FaCheckCircle />}
                      {challenge.status === 'rejected' && <FaTimesCircle />}
                      {challenge.status}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <ActionButton variant="approve">
                        <FaCheckCircle />
                        Approve
                      </ActionButton>
                      <ActionButton variant="reject">
                        <FaTimesCircle />
                        Reject
                      </ActionButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </Table>
          )}
        </Section>

        <Section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <SectionTitle>
            <FaGraduationCap />
            Quick Actions
          </SectionTitle>
          <QuickActions>
            <ActionCard whileHover={{ scale: 1.02 }}>
              <ActionTitle>Create Challenge</ActionTitle>
              <ActionDescription>
                Design a new eco-challenge for your students
              </ActionDescription>
              <ActionButton variant="primary">
                <FaPlus />
                Create
              </ActionButton>
            </ActionCard>

            <ActionCard whileHover={{ scale: 1.02 }}>
              <ActionTitle>View Students</ActionTitle>
              <ActionDescription>
                Monitor your students' progress and activities
              </ActionDescription>
              <ActionButton>
                <FaEye />
                View
              </ActionButton>
            </ActionCard>

            <ActionCard whileHover={{ scale: 1.02 }}>
              <ActionTitle>School Analytics</ActionTitle>
              <ActionDescription>
                View detailed analytics for your school
              </ActionDescription>
              <ActionButton>
                <FaChartLine />
                Analytics
              </ActionButton>
            </ActionCard>

            <ActionCard whileHover={{ scale: 1.02 }}>
              <ActionTitle>Manage Modules</ActionTitle>
              <ActionDescription>
                Create and edit learning modules
              </ActionDescription>
              <ActionButton>
                <FaEdit />
                Manage
              </ActionButton>
            </ActionCard>
          </QuickActions>
        </Section>
      </ContentGrid>

      <Section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <SectionTitle>
          <FaSchool />
          Recent Learning Modules
        </SectionTitle>
        {modules.length === 0 ? (
          <EmptyState>
            <EmptyIcon>📚</EmptyIcon>
            <EmptyText>No modules available</EmptyText>
          </EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <div>Title</div>
              <div>Category</div>
              <div>Difficulty</div>
              <div>Actions</div>
            </TableHeader>
            {modules.map((module) => (
              <TableRow key={module.id}>
                <TableCell>{module.title}</TableCell>
                <TableCell>{module.category}</TableCell>
                <TableCell>
                  <StatusBadge status={module.difficulty}>
                    {module.difficulty}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <ActionButton>
                      <FaEye />
                      View
                    </ActionButton>
                    <ActionButton>
                      <FaEdit />
                      Edit
                    </ActionButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        )}
      </Section>
    </TeacherContainer>
  );
}

export default TeacherDashboard;
