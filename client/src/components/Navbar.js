import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  FaLeaf, 
  FaBars, 
  FaTimes, 
  FaUser, 
  FaSignOutAlt,
  FaTrophy,
  FaGraduationCap,
  FaCog,
  FaHome
} from 'react-icons/fa';

import { useAuth } from '../context/AuthContext';

const NavbarContainer = styled.nav`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 1rem 2rem;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const NavContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
  }
`;

const LogoIcon = styled.div`
  font-size: 2rem;
`;

const LogoText = styled.span`
  background: linear-gradient(45deg, #4ade80, #22c55e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  color: white;
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
  position: relative;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #4ade80;
  }

  ${props => props.active && `
    background: rgba(74, 222, 128, 0.2);
    color: #4ade80;
  `}
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  font-weight: 500;
`;

const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(45deg, #4ade80, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
`;

const DropdownMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 1rem;
  padding: 1rem;
  min-width: 200px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.2);
  z-index: 1000;
`;

const DropdownItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #374151;
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
  font-weight: 500;

  &:hover {
    background: rgba(74, 222, 128, 0.1);
    color: #16a34a;
  }
`;

const DropdownDivider = styled.div`
  height: 1px;
  background: rgba(0, 0, 0, 0.1);
  margin: 0.5rem 0;
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #ef4444;
  background: none;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  width: 100%;
  text-align: left;

  &:hover {
    background: rgba(239, 68, 68, 0.1);
  }
`;

const AuthButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const AuthButton = styled(Link)`
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;

  ${props => props.primary ? `
    background: linear-gradient(45deg, #4ade80, #22c55e);
    color: white;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);
    }
  ` : `
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.2);

    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `}
`;

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;

  @media (max-width: 768px) {
    display: block;
  }
`;

const MobileMenu = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  padding: 2rem;

  @media (min-width: 769px) {
    display: none;
  }
`;

const MobileMenuHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const MobileMenuContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MobileNavLink = styled(Link)`
  color: white;
  text-decoration: none;
  font-size: 1.2rem;
  font-weight: 500;
  padding: 1rem;
  border-radius: 0.75rem;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const MobileUserInfo = styled.div`
  color: white;
  padding: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin-top: 2rem;
`;

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowDropdown(false);
  };

  const isActive = (path) => location.pathname === path;

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student':
        return <FaUser />;
      case 'teacher':
        return <FaGraduationCap />;
      case 'admin':
        return <FaCog />;
      default:
        return <FaUser />;
    }
  };

  return (
    <NavbarContainer>
      <NavContent>
        <Logo to="/">
          <LogoIcon>🌱</LogoIcon>
          <LogoText>EcoQuest</LogoText>
        </Logo>

        {user ? (
          <>
            <NavLinks>
              <NavLink to="/dashboard" active={isActive('/dashboard')}>
                <FaHome />
                Dashboard
              </NavLink>
              <NavLink to="/learning" active={isActive('/learning')}>
                <FaGraduationCap />
                Learning
              </NavLink>
              <NavLink to="/challenges" active={isActive('/challenges')}>
                <FaLeaf />
                Challenges
              </NavLink>
              <NavLink to="/leaderboard" active={isActive('/leaderboard')}>
                <FaTrophy />
                Leaderboard
              </NavLink>
            </NavLinks>

            <UserSection>
              <UserInfo>
                <UserAvatar>
                  {user.firstName?.charAt(0)}
                </UserAvatar>
                <div>
                  <div>{user.firstName} {user.lastName}</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </div>
                </div>
              </UserInfo>

              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    padding: '0.5rem',
                    borderRadius: '0.5rem',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {getRoleIcon(user.role)}
                </button>

                <AnimatePresence>
                  {showDropdown && (
                    <DropdownMenu
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <DropdownItem to="/profile">
                        <FaUser />
                        Profile
                      </DropdownItem>
                      <DropdownItem to="/settings">
                        <FaCog />
                        Settings
                      </DropdownItem>
                      <DropdownDivider />
                      <LogoutButton onClick={handleLogout}>
                        <FaSignOutAlt />
                        Logout
                      </LogoutButton>
                    </DropdownMenu>
                  )}
                </AnimatePresence>
              </div>
            </UserSection>
          </>
        ) : (
          <AuthButtons>
            <AuthButton to="/login">Sign In</AuthButton>
            <AuthButton to="/register" primary>Get Started</AuthButton>
          </AuthButtons>
        )}

        <MobileMenuButton onClick={() => setShowMobileMenu(true)}>
          <FaBars />
        </MobileMenuButton>
      </NavContent>

      <AnimatePresence>
        {showMobileMenu && (
          <MobileMenu
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <MobileMenuHeader>
              <Logo to="/" onClick={() => setShowMobileMenu(false)}>
                <LogoIcon>🌱</LogoIcon>
                <LogoText>EcoQuest</LogoText>
              </Logo>
              <button
                onClick={() => setShowMobileMenu(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '1.5rem',
                  cursor: 'pointer'
                }}
              >
                <FaTimes />
              </button>
            </MobileMenuHeader>

            <MobileMenuContent>
              {user ? (
                <>
                  <MobileNavLink to="/dashboard" onClick={() => setShowMobileMenu(false)}>
                    <FaHome /> Dashboard
                  </MobileNavLink>
                  <MobileNavLink to="/learning" onClick={() => setShowMobileMenu(false)}>
                    <FaGraduationCap /> Learning
                  </MobileNavLink>
                  <MobileNavLink to="/challenges" onClick={() => setShowMobileMenu(false)}>
                    <FaLeaf /> Challenges
                  </MobileNavLink>
                  <MobileNavLink to="/leaderboard" onClick={() => setShowMobileMenu(false)}>
                    <FaTrophy /> Leaderboard
                  </MobileNavLink>
                  <MobileNavLink to="/profile" onClick={() => setShowMobileMenu(false)}>
                    <FaUser /> Profile
                  </MobileNavLink>
                  <MobileUserInfo>
                    <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                      {user.firstName} {user.lastName}
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '1rem' }}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </div>
                    <button
                      onClick={handleLogout}
                      style={{
                        background: 'rgba(239, 68, 68, 0.2)',
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        width: '100%',
                        fontWeight: '500'
                      }}
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </MobileUserInfo>
                </>
              ) : (
                <>
                  <MobileNavLink to="/login" onClick={() => setShowMobileMenu(false)}>
                    Sign In
                  </MobileNavLink>
                  <MobileNavLink to="/register" onClick={() => setShowMobileMenu(false)}>
                    Get Started
                  </MobileNavLink>
                </>
              )}
            </MobileMenuContent>
          </MobileMenu>
        )}
      </AnimatePresence>
    </NavbarContainer>
  );
}

export default Navbar;
