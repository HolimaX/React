import React, { useCallback, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useOktaAuth } from '@okta/okta-react';
import ReactGA from 'react-ga4';
import { componentIdentityDescriptionAH } from '../../utils/security';
import { trackPageview } from '../../utils/interop';

export { componentIdentityDescriptionAH };

const Navigation = () => {
  const { oktaAuth, authState } = useOktaAuth();

  const logout = useCallback(async () => {
    try {
      if (oktaAuth?.tokenManager?.clear) {
        oktaAuth.tokenManager.clear();
      }
      if (oktaAuth?.signOut) {
        await oktaAuth.signOut();
      }
    } catch (_err) {
      // Suppress auth provider error details on client logout
    }
  }, [oktaAuth]);

  useEffect(() => {
    trackPageview(ReactGA, window.location.pathname);
  }, []);

  if (!authState) return null;

  const authNav = authState.isAuthenticated ? (
    <>
      <li className="nav-item">
        <NavLink className={({ isActive }) => `nav-link font-weight-bold${isActive ? ' active' : ''}`} to="/profile">Profile</NavLink>
      </li>
      <li className="nav-item">
        <button type="button" className="btn btn-link nav-link text-warning" onClick={logout}>Logout</button>
      </li>
    </>
  ) : (
    <>
      <li className="nav-item">
        <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/login">Login</NavLink>
      </li>
      <li className="nav-item">
        <NavLink className={({ isActive }) => `nav-link text-warning font-weight-bold${isActive ? ' active' : ''}`} to="/register">Register</NavLink>
      </li>
    </>
  );

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm" aria-label="Dashboard navigation">
      <div className="container-fluid">
        <Link to="/" className="navbar-brand text-warning font-weight-bold">
          {authState.isAuthenticated ? <><abbr title="Personalized Cloud Dashboard">PCD</abbr> Home</> : <><abbr title="Cloud Dashboard">CD</abbr> Home</>}
        </Link>
        <ul className="navbar-nav ms-auto align-items-center">
          {authNav}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
