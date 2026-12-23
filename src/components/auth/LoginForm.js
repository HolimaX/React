import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOktaAuth } from '@okta/okta-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBeer, faEnvelope, faLock } from '@fortawesome/free-solid-svg-icons';

const GENERIC_AUTH_ERROR = 'Login failed. Please verify your credentials and try again.';

const LoginForm = () => {
  const { oktaAuth } = useOktaAuth();
  const [sessionToken, setSessionToken] = useState(null);
  const [error, setError] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clear credentials from component state on unmount
  useEffect(() => () => {
    setPassword('');
    setSessionToken(null);
  }, []);

  const handleOidcRedirect = () => {
    setError(null);
    if (oktaAuth?.signInWithRedirect) {
      Promise.resolve(oktaAuth.signInWithRedirect()).catch(() => {
        setError('Unable to initiate Okta OIDC sign-in. Please verify authentication configuration.');
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError('Please enter both username and password.');
      return;
    }

    const signInFn = oktaAuth?.signInWithCredentials || oktaAuth?.signIn;
    if (!signInFn) {
      setError('Authentication provider is unavailable in this environment.');
      return;
    }

    const submittedPassword = password;
    // Clear password immediately from React state after capturing for submission
    setPassword('');
    setIsSubmitting(true);

    Promise.resolve(
      signInFn.call(oktaAuth, {
        username: trimmedUsername,
        password: submittedPassword
      })
    )
      .then((res) => {
        if (res && res.sessionToken) {
          setSessionToken(res.sessionToken);
        } else {
          setError(GENERIC_AUTH_ERROR);
        }
      })
      .catch(() => {
        // Show a generic login error without exposing identity provider internals
        setError(GENERIC_AUTH_ERROR);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleUsernameChange = (e) => setUsername(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);

  if (sessionToken) {
    if (oktaAuth?.signInWithRedirect) {
      oktaAuth.signInWithRedirect({ sessionToken });
    }
    return null;
  }

  return (
    <div className="bg-light py-5 min-vh-100 mt-5">
      {error && (
        <div className="alert alert-warning alert-dismissible fade show shadow-sm" role="alert">
          <strong>Notice:</strong> {error}
          <button type="button" className="btn-close" onClick={() => setError(null)} aria-label="Close"></button>
        </div>
      )}
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-5">
          <div className="card shadow-sm border-0 rounded-3">
            <div className="card-header bg-white border-bottom-0 pt-4 text-center">
              <div className="text-warning mb-2 display-4">
                <FontAwesomeIcon icon={faBeer} aria-hidden="true" />
              </div>
              <h3 className="fw-light my-2">Account Login</h3>
              <p className="text-muted small">Access Personalized Cloud Dashboard (<abbr title="Personalized Cloud Dashboard">PCD</abbr>) features!</p>
            </div>

            <div className="card-body px-4">
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="username" className="form-label small text-muted">Username:</label>
                  <div className="input-group input-group-alternative">
                    <span className="input-group-text" aria-hidden="true"><FontAwesomeIcon icon={faEnvelope} className="text-muted" aria-hidden="true" /></span>
                    <input
                      className="form-control"
                      placeholder="Username or Email"
                      type="text"
                      id="username"
                      name="username"
                      autoComplete="username"
                      maxLength={254}
                      value={username}
                      onChange={handleUsernameChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label small text-muted">Password:</label>
                  <div className="input-group input-group-alternative">
                    <span className="input-group-text" aria-hidden="true"><FontAwesomeIcon icon={faLock} className="text-muted" aria-hidden="true" /></span>
                    <input
                      className="form-control"
                      placeholder="Password"
                      type="password"
                      id="password"
                      name="password"
                      autoComplete="current-password"
                      maxLength={128}
                      value={password}
                      onChange={handlePasswordChange}
                      required
                    />
                  </div>
                </div>

                <div className="text-center mb-3">
                  <button
                    type="submit"
                    id="submit"
                    disabled={isSubmitting}
                    className="btn btn-warning w-100 shadow-sm py-2 fw-bold text-uppercase"
                  >
                    Login
                  </button>
                </div>

                {oktaAuth?.signInWithRedirect && (
                  <div className="text-center mb-3">
                    <button
                      type="button"
                      onClick={handleOidcRedirect}
                      className="btn btn-outline-dark w-100 py-2 fw-semibold"
                    >
                      Sign in with Okta (OIDC / PKCE)
                    </button>
                  </div>
                )}

                <div className="text-center mt-3">
                  <p className="small text-muted mb-0">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="text-warning fw-bold">Register here</Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
