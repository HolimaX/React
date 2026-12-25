import React from "react";
import { sanitizeUrl } from "../utils/security";

const BeerDetails = ({ beer = {}, onClose }) => {
  const safeImageUrl = sanitizeUrl(beer.image_url, { allowRelative: true, fallback: '' });

  const renderFoodPairing = () => {
    return beer.food_pairing?.map((item, key) => (
      <li key={key}>{item}</li>
    ));
  };

  const renderSimilarBeers = () => {
    return beer.similar?.map(similarBeer => {
      const similarImageUrl = sanitizeUrl(similarBeer.image_url, { allowRelative: true, fallback: '' });
      return (
        <div className="col-lg-4 text-center" key={similarBeer.id}>
          <div className="similar-beer m-1 p-3">
            {similarImageUrl ? (
              <img
                src={similarImageUrl}
                alt={similarBeer.name}
                className="img-fluid d-block mx-auto"
                referrerPolicy="no-referrer"
              />
            ) : null}
            <h6 className="font-weight-bold text-muted my-3">{similarBeer.name}</h6>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="modal-body py-3">
      <button
        type="button"
        className="btn-close float-end"
        onClick={onClose}
        aria-label="Close beer details"
        title="Close beer details"
      />

      <div className="row p-2 beer-detail">
        <div className="col-lg-3 mb-2 p-2">
          {safeImageUrl ? (
            <img
              src={safeImageUrl}
              alt={beer.name || "Beer illustration"}
              className="img-fluid d-block mx-auto"
              referrerPolicy="no-referrer"
            />
          ) : null}
        </div>
        <div className="col-lg-9 p-2">
          <h3 className="text-warning font-weight-bold">{beer.name}</h3>
          <h5 className="beer-tagline">{beer.tagline}</h5>

          <div className="divider my-2" aria-hidden="true" />

          <ul className="list-inline">
            <li className="list-inline-item">
              <strong><abbr title="International Bitterness Units">IBU</abbr>:</strong> {beer.ibu ?? 'N/A'}
            </li>
            <li className="list-inline-item">
              <strong><abbr title="Alcohol by Volume">ABV</abbr>:</strong> {beer.abv != null ? `${beer.abv}%` : 'N/A'}
            </li>
            <li className="list-inline-item">
              <strong><abbr title="European Brewery Convention">EBC</abbr>:</strong> {beer.ebc ?? 'N/A'}
            </li>
          </ul>

          <p className="my-3">{beer.description}</p>

          <h5 className="text-muted">Best served with:</h5>
          <ul>{beer.food_pairing && renderFoodPairing()}</ul>
        </div>
      </div>

      <div className="row align-items-center p-2">
        <div className="col">
          <h4 className="my-2 text-warning">You might also like:</h4>
          <div className="row">
            {beer.similar && renderSimilarBeers()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeerDetails;
