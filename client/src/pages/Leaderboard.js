import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import { 
  FaTrophy, 
  FaMedal, 
  FaAward, 
  FaCrown,
  FaFire,
  FaLeaf,
  FaTree,
  FaFilter,
  FaUsers,
  FaSchool
} from 'react-icons/fa';

import { leaderboardAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const LeaderboardContainer = styled.div`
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
  background: linear-gradient(45deg, #fbbf24, #f59e0b);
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

const Filters = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  justify-content: center;
`;

const FilterButton = styled.button`
  background: ${props => props.active ? 'linear-gradient(45deg, #fbbf24, #f59e0b)' : 'rgba(255, 255, 255, 0.1)'};
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: linear-gradient(45deg, #fbbf24, #f59e0b);
    transform: translateY(-2px);
  }
`;

const LeaderboardCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  margin-bottom: 2rem;
`;

const LeaderboardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const LeaderboardTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LeaderboardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const LeaderboardItem = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateX(5px);
  }

  ${props => props.topThree && `
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(245, 158, 11, 0.2));
    border-color: rgba(251, 191, 36, 0.3);
  `}

  ${props => props.currentUser && `
    background: linear-gradient(135deg, rgba(74, 222, 128, 0.2), rgba(34, 197, 94, 0.2));
    border-color: rgba(74, 222, 128, 0.3);
  `}
`;

const Rank = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  min-width: 3rem;
  text-align: center;
  color: ${props => {
    if (props.rank === 1) return '#fbbf24';
    if (props.rank === 2) return '#a3a3a3';
    if (props.rank === 3) return '#cd7f32';
    return 'white';
  }};
`;

const RankIcon = styled.div`
  font-size: 2rem;
  color: ${props => {
    if (props.rank === 1) return '#fbbf24';
    if (props.rank === 2) return '#a3a3a3';
    if (props.rank === 3) return '#cd7f32';
    return 'white';
  }};
`;

const UserInfo = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.2rem;
`;

const UserDetails = styled.div`
  flex: 1;
`;

const UserName = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
`;

const UserSchool = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
`;

const UserStats = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
`;

const Points = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #4ade80;
`;

const Co2Saved = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const Badge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  background: ${props => {
    if (props.rank === 1) return 'linear-gradient(45deg, #fbbf24, #f59e0b)';
    if (props.rank === 2) return 'linear-gradient(45deg, #a3a3a3, #737373)';
    if (props.rank === 3) return 'linear-gradient(45deg, #cd7f32, #b45309)';
    return 'rgba(255, 255, 255, 0.1)';
  }};
  color: white;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: white;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.6;
`;

const EmptyTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`;

const EmptyText = styled.p`
  opacity: 0.8;
  font-size: 1.1rem;
`;

function Leaderboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('all_time');
  const [selectedType, setSelectedType] = useState('individual');

  const { data: leaderboardData, isLoading } = useQuery(
    ['leaderboard', selectedPeriod, selectedType],
    () => leaderboardAPI.getLeaderboard({
      period: selectedPeriod,
      type: selectedType
    })
  );

  const periods = [
    { id: 'all_time', name: 'All Time', icon: <FaTrophy /> },
    { id: 'monthly', name: 'This Month', icon: <FaMedal /> },
    { id: 'weekly', name: 'This Week', icon: <FaAward /> }
  ];

  const types = [
    { id: 'individual', name: 'Individual', icon: <FaUsers /> },
    { id: 'school', name: 'Schools', icon: <FaSchool /> }
  ];

  const leaderboard = leaderboardData?.data || [];

  if (isLoading) {
    return <LoadingSpinner text="Loading leaderboard..." />;
  }

  const getRankIcon = (rank) => {
    if (rank === 1) return <FaCrown />;
    if (rank === 2) return <FaMedal />;
    if (rank === 3) return <FaAward />;
    return null;
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return 'Champion';
    if (rank === 2) return 'Runner-up';
    if (rank === 3) return 'Third Place';
    if (rank <= 10) return 'Top 10';
    if (rank <= 50) return 'Top 50';
    return 'Participant';
  };

  return (
    <LeaderboardContainer>
      <Header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Title>Leaderboard</Title>
        <Subtitle>
          See how you rank among fellow eco-warriors and schools making a difference
        </Subtitle>
      </Header>

      <Filters>
        {periods.map((period) => (
          <FilterButton
            key={period.id}
            active={selectedPeriod === period.id}
            onClick={() => setSelectedPeriod(period.id)}
          >
            {period.icon}
            {period.name}
          </FilterButton>
        ))}
      </Filters>

      <Filters>
        {types.map((type) => (
          <FilterButton
            key={type.id}
            active={selectedType === type.id}
            onClick={() => setSelectedType(type.id)}
          >
            {type.icon}
            {type.name}
          </FilterButton>
        ))}
      </Filters>

      {leaderboard.length === 0 ? (
        <EmptyState>
          <EmptyIcon>🏆</EmptyIcon>
          <EmptyTitle>No leaderboard data</EmptyTitle>
          <EmptyText>
            Complete some challenges to appear on the leaderboard!
          </EmptyText>
        </EmptyState>
      ) : (
        <LeaderboardCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <LeaderboardHeader>
            <LeaderboardTitle>
              <FaTrophy />
              {selectedType === 'individual' ? 'Individual' : 'School'} Rankings
            </LeaderboardTitle>
          </LeaderboardHeader>

          <LeaderboardList>
            {leaderboard.map((item, index) => {
              const rank = index + 1;
              const isTopThree = rank <= 3;
              
              return (
                <LeaderboardItem
                  key={item.id}
                  topThree={isTopThree}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Rank rank={rank}>
                    {isTopThree ? (
                      <RankIcon rank={rank}>
                        {getRankIcon(rank)}
                      </RankIcon>
                    ) : (
                      rank
                    )}
                  </Rank>

                  <UserInfo>
                    <UserAvatar>
                      {selectedType === 'individual' 
                        ? item.first_name?.charAt(0) || 'U'
                        : item.school_name?.charAt(0) || 'S'
                      }
                    </UserAvatar>
                    <UserDetails>
                      <UserName>
                        {selectedType === 'individual' 
                          ? `${item.first_name} ${item.last_name}`
                          : item.school_name
                        }
                      </UserName>
                      <UserSchool>
                        {selectedType === 'individual' 
                          ? item.school_name || 'No school'
                          : `${item.city}, ${item.state}`
                        }
                      </UserSchool>
                    </UserDetails>
                  </UserInfo>

                  <UserStats>
                    <Points>{item.total_points?.toLocaleString()} pts</Points>
                    <Co2Saved>
                      <FaTree />
                      {item.total_co2_saved || 0}kg CO₂
                    </Co2Saved>
                  </UserStats>

                  <Badge rank={rank}>
                    {getRankBadge(rank)}
                  </Badge>
                </LeaderboardItem>
              );
            })}
          </LeaderboardList>
        </LeaderboardCard>
      )}
    </LeaderboardContainer>
  );
}

export default Leaderboard;
