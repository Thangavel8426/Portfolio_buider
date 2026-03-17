import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

export function TopNav({ rightSlot }) {
  return (
    <motion.header
      className="topNav"
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="topNavInner">
        <Link className="brand" to="/dashboard">
          Student Portfolio Builder
        </Link>
        <nav className="navLinks">
          <NavLink to="/dashboard" end className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')}>
            Home
          </NavLink>
          <NavLink
            to="/builder"
            className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')}
          >
            Builder
          </NavLink>
          <NavLink
            to="/portfolio"
            className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')}
          >
            Portfolio
          </NavLink>
        </nav>
        <div className="navRight">{rightSlot}</div>
      </div>
    </motion.header>
  );
}

