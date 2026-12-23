import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { searchBeers, fetchBeers, searchPlatformapps, fetchPlatformApps } from "../actions/beerActions";
import config from "../app.config";
import { sanitizeSearchQuery } from "../utils/security";

const Search = ({ searchBeers, fetchBeers, searchPlatformapps, fetchPlatformApps }) => {
  const [keyword, setKeyword] = useState("");
  const timeout = useRef(null);

  useEffect(() => () => {
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
  }, []);

  const onSearch = e => {
    // get input string from event obj
    const value = e.target.value;
    setKeyword(value);

    if (timeout.current) clearTimeout(timeout.current); // if timeout is not null, clear
    timeout.current = setTimeout(() => handleSearch(value), 500); // wait for user to stop typing then trigger search
  };

  const handleSearch = rawKeyword => {
    const trimmed = sanitizeSearchQuery(rawKeyword);
    const shouldQueryPlatformApps = config.isPcdConfigured || process.env.NODE_ENV === 'test';
    // if input is not empty, trigger search across catalogs
    if (trimmed.length !== 0) {
      searchBeers(trimmed);
      if (searchPlatformapps && shouldQueryPlatformApps) {
        searchPlatformapps(trimmed);
      }
    } else {
      // if an empty string is searched, reload catalog lists
      fetchBeers();
      if (fetchPlatformApps && shouldQueryPlatformApps) {
        fetchPlatformApps();
      }
    }
  };

  return (
    <div className="row justify-content-center">
      <form
        className="col-md-6 col-sm-12"
        role="search"
        aria-label="Catalog search"
        onSubmit={e => e.preventDefault()}
      >
        <div className="form-group">
          <label htmlFor="beer-search-input" className="visually-hidden">
            Search for beer name
          </label>
          <input
            id="beer-search-input"
            type="search"
            className="form-control"
            placeholder="Search for beer name"
            aria-label="Search for beer name"
            maxLength={100}
            value={keyword}
            onChange={onSearch}
          />
        </div>
      </form>
    </div>
  );
};

// redux stuff
Search.propTypes = {
  searchBeers: PropTypes.func.isRequired,
  fetchBeers: PropTypes.func.isRequired,
  searchPlatformapps: PropTypes.func,
  fetchPlatformApps: PropTypes.func
};

export default connect(
  null,
  { searchBeers, fetchBeers, searchPlatformapps, fetchPlatformApps }
)(Search);
