import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          ContriRadar
        </Link>

        <div className="nav-links">
          <NavLink to="/lounge" className="nav-link">
            Lounge
          </NavLink>
          <NavLink to="/" end className="nav-link">
            Radar
          </NavLink>
          <NavLink to="/guide" className="nav-link">
            Starter Guide
          </NavLink>
        </div>
      </div>
    </nav>
  )
}

export default Navbar