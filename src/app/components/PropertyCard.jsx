"use client";

import { useState, useRef } from "react";
import "./PropertyCard.css";

/* -------------------- Helper functions -------------------- */

export function formatPrice(value) {
  if (value === null || value === undefined || value === "") {
    return "Price on request";
  }

  const number = Number(value);

  if (Number.isNaN(number)) return "Price on request";

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2).replace(/\.?0+$/, "")} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2).replace(/\.?0+$/, "")} L`;
  }

  return `₹${number.toLocaleString("en-IN")}`;
}

function isEmpty(value) {
  return value === null || value === undefined || value === "";
}

function formatNumber(value) {
  if (isEmpty(value)) return null;

  const number = Number(value);

  return Number.isNaN(number)
    ? String(value)
    : number.toLocaleString("en-IN");
}

function displayValue(value) {
  if (isEmpty(value)) return "Not available";

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "Not available";
  }

  if (typeof value === "object") {
    return value.name || value.label || value.type || JSON.stringify(value);
  }

  return String(value);
}

function getLandArea(value) {
  if (!value) return null;
  return `${formatNumber(value)} sq ft`;
}

function getPriceRange(property) {
  const { minPrice, maxPrice, price } = property;

  if (!isEmpty(minPrice)) {
    return isEmpty(maxPrice)
      ? formatPrice(minPrice)
      : `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;
  }

  if (!isEmpty(maxPrice)) return formatPrice(maxPrice);
  if (!isEmpty(price)) return displayValue(price);

  return "Price on request";
}

function getProjectImages(assets = [], fallbackImages = []) {
  const assetImages = Array.isArray(assets)
    ? assets
        .filter(
          (asset) =>
            asset &&
            asset.url &&
            (asset.type === "project" ||
              asset.type === "image" ||
              asset.type === "project_image")
        )
        .map((asset) => asset.url)
    : [];

  if (assetImages.length) return assetImages;

  return Array.isArray(fallbackImages)
    ? fallbackImages.filter((image) => typeof image === "string" && image.trim())
    : [];
}

function getLocation(property) {
  const location = [property.subLocality, property.locality, property.city]
    .filter(Boolean)
    .join(", ");

  return location || property.place || "";
}

function getChips(property) {
  return [property.projectType, property.status, property.projectStatus]
    .filter((v) => !isEmpty(v))
    .map(displayValue);
}

function getBuilderValue(builder, primary, fallback) {
  return builder?.[primary] ?? builder?.[fallback];
}

function getMapUrl(location) {
  if (!location || typeof location !== "object") return null;

  const lat = location.lat ?? location.latitude;
  const lng = location.lng ?? location.longitude;

  if (lat === undefined || lng === undefined) return null;

  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/* -------------------- Icons -------------------- */

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function Chevron({ direction }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  );
}

/* -------------------- Reusable Image Slider -------------------- */

export function ImageSlider({ images = [], alt = "Property", className = "" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef(null);

  const safeImages = Array.isArray(images) ? images : [];
  const totalImages = safeImages.length;

  function previousImage() {
    if (totalImages < 2) return;
    setActiveIndex((current) => (current === 0 ? totalImages - 1 : current - 1));
  }

  function nextImage() {
    if (totalImages < 2) return;
    setActiveIndex((current) => (current === totalImages - 1 ? 0 : current + 1));
  }

  function handleTouchStart(event) {
    touchStart.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (touchStart.current === null) return;

    const difference = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;

    if (Math.abs(difference) > 45) {
      difference < 0 ? nextImage() : previousImage();
    }
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") previousImage();
    if (event.key === "ArrowRight") nextImage();
  }

  return (
    <div
      className={`pc-slider ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${alt} photos`}
      tabIndex={totalImages > 1 ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {totalImages > 0 ? (
        <div
          className="pc-slider-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {safeImages.map((image, index) => (
            <img
              key={`${image}-${index}`}
              src={image}
              alt={`${alt} image ${index + 1}`}
              loading={index === 0 ? "eager" : "lazy"}
              draggable="false"
            />
          ))}
        </div>
      ) : (
        <div className="pc-no-image">
          <span>No photos yet</span>
        </div>
      )}

      {totalImages > 1 && (
        <>
          <button type="button" className="pc-arrow pc-prev" onClick={previousImage} aria-label="Previous image">
            <Chevron direction="left" />
          </button>

          <button type="button" className="pc-arrow pc-next" onClick={nextImage} aria-label="Next image">
            <Chevron direction="right" />
          </button>

          <div className="pc-slider-dots">
            {safeImages.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`pc-dot ${activeIndex === index ? "active" : ""}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={activeIndex === index ? "true" : undefined}
              />
            ))}
          </div>

          <span className="pc-image-count" aria-hidden="true">
            {activeIndex + 1}/{totalImages}
          </span>
        </>
      )}
    </div>
  );
}

/* -------------------- Reusable pieces -------------------- */

/** Row inside a cream panel. Renders nothing when there is no value. */
function Fact({ label, value, wide = false }) {
  if (isEmpty(value)) return null;

  return (
    <div className={`pc-fact ${wide ? "pc-wide" : ""}`}>
      <dt className="pc-fact-label">{label}</dt>
      <dd className="pc-fact-value">{displayValue(value)}</dd>
    </div>
  );
}

function Heading({ children }) {
  return <h3 className="pc-heading">{children}</h3>;
}

function Chips({ items }) {
  if (!items.length) return null;

  return (
    <ul className="pc-chips">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/* -------------------- Page 1: Overview -------------------- */

export function PropertyOverview({ property, onViewDetails }) {
  const { name, segment, landAreaSqft, assets } = property;

  const images = getProjectImages(assets, property.images);
  const location = getLocation(property);

  return (
    <section className="pc-page pc-overview">
      <div className="pc-image-wrapper">
        <ImageSlider images={images} alt={name} />
      </div>

      <div className="pc-overview-body">
        <h2 className="pc-name">{name || "Property name not available"}</h2>
        <p className="pc-price">{getPriceRange(property)}</p>

        {location && (
          <p className="pc-location">
            <PinIcon />
            <span>{location}</span>
          </p>
        )}

        <Chips items={getChips(property)} />

        <div className="pc-overview-grid">
          <div className="pc-info-box">
            <span>Segment</span>
            <strong>{displayValue(segment)}</strong>
          </div>

          <div className="pc-info-box">
            <span>Land area</span>
            <strong>{getLandArea(landAreaSqft) || "Not available"}</strong>
          </div>
        </div>

        {onViewDetails && (
          <button type="button" className="pc-cta" onClick={onViewDetails}>
            View details
            <Chevron direction="right" />
          </button>
        )}
      </div>
    </section>
  );
}

/* -------------------- Page 2: Project Details -------------------- */

export function PropertyDetails({ property, onBack, onViewBuilder }) {
  const {
    name,
    description,
    projectType,
    segment,
    totalFloors,
    numberOfUnits,
    landAreaSqft,
    constructionType,
    developerCategory,
    address,
    location,
    rtbEnabled,
    assets = [],
  } = property;

  const images = getProjectImages(assets, property.images);

  const brochure = Array.isArray(assets)
    ? assets.find((asset) => asset?.type === "documents" || asset?.type === "brochure")
    : null;

  const mapUrl = getMapUrl(location);
  const place = getLocation(property);

  return (
    <section className="pc-page pc-scroll">
      <div className="pc-detail-hero">
        <ImageSlider images={images} alt={name} className="pc-detail-slider" />

        {onBack && (
          <button type="button" className="pc-back" onClick={onBack} aria-label="Back to overview">
            <Chevron direction="left" />
          </button>
        )}
      </div>

      <div className="pc-details-body">
        <h2 className="pc-name">{name || "Property name not available"}</h2>
        <p className="pc-price">{getPriceRange(property)}</p>

        {place && (
          <p className="pc-location">
            <PinIcon />
            <span>{place}</span>
          </p>
        )}

        <Chips items={getChips(property)} />

        {description && (
          <>
            <Heading>About the project</Heading>
            <p className="pc-description">{description}</p>
          </>
        )}

        <Heading>Project information</Heading>
        <dl className="pc-panel">
          <Fact label="Project type" value={projectType} />
          <Fact label="Segment" value={segment} />
          <Fact label="Total floors" value={formatNumber(totalFloors)} />
          <Fact label="Total units" value={formatNumber(numberOfUnits)} />
          <Fact label="Land area" value={getLandArea(landAreaSqft)} />
          <Fact label="Construction type" value={constructionType} />
          <Fact label="Developer category" value={developerCategory} wide />
          <Fact label="Address" value={address} wide />
          <Fact
            label="Ready to buy"
            value={rtbEnabled === undefined ? null : rtbEnabled ? "Enabled" : "Not enabled"}
          />
        </dl>

        {(brochure?.url || mapUrl) && (
          <div className="pc-extra-links">
            {brochure?.url && (
              <a href={brochure.url} target="_blank" rel="noopener noreferrer" className="pc-outline-button">
                View brochure
              </a>
            )}

            {mapUrl && (
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="pc-outline-button">
                View location
              </a>
            )}
          </div>
        )}

        {onViewBuilder && (
          <button type="button" className="pc-cta" onClick={onViewBuilder}>
            About the builder
            <Chevron direction="right" />
          </button>
        )}
      </div>
    </section>
  );
}

/* -------------------- Page 3: Builder Information -------------------- */

export function BuilderDetails({ property }) {
  const builder = property?.builder;

  if (!builder) {
    return (
      <section className="pc-page pc-builder-page">
        <div className="pc-builder-empty">
          <h2>Builder information</h2>
          <p>Builder details are not available yet.</p>
        </div>
      </section>
    );
  }

  const completed = getBuilderValue(builder, "completedProjects", "completed");
  const ongoing = getBuilderValue(builder, "ongoingProjects", "ongoing");

  const { phone, email } = builder;

  const cities = Array.isArray(builder.citiesAvailable)
    ? builder.citiesAvailable.join(", ")
    : builder.citiesAvailable;

  return (
    <section className="pc-page pc-scroll pc-builder-page">
      <div className="pc-builder-banner">
        <div className="pc-builder-avatar" aria-hidden="true">
          {(builder.name || "B").charAt(0).toUpperCase()}
        </div>

        <div>
          <h2>{builder.name || "Builder name"}</h2>
          <p>{builder.status || "Project by"}</p>
        </div>
      </div>

      <div className="pc-builder-body">
        {builder.description && (
          <>
            <Heading>Overview</Heading>
            <p className="pc-description">{builder.description}</p>
          </>
        )}

        <dl className="pc-builder-stats">
          <div className="pc-stat-box">
            <dd>{formatNumber(completed) ?? "—"}</dd>
            <dt>Completed</dt>
          </div>

          <div className="pc-stat-box">
            <dd>{formatNumber(ongoing) ?? "—"}</dd>
            <dt>Ongoing</dt>
          </div>

          <div className="pc-stat-box">
            <dd>{formatNumber(builder.totalProjects) ?? "—"}</dd>
            <dt>Total</dt>
          </div>
        </dl>

        <Heading>Contact</Heading>
        <dl className="pc-panel">
          <Fact label="Email" value={email} wide />
          <Fact label="Phone" value={phone} />
          <Fact label="Cities" value={cities} wide />
          <Fact label="Corporate address" value={builder.corporateAddress} wide />
        </dl>

        {(phone || email) && (
          <div className="pc-contact-actions">
            {phone && (
              <a href={`tel:${phone}`} className="pc-contact-button">
                Call builder
              </a>
            )}

            {email && (
              <a href={`mailto:${email}`} className="pc-contact-button pc-email-button">
                Email builder
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------- Main Reusable Property Card -------------------- */

const CARD_TABS = [
  { id: "overview", label: "Overview" },
  { id: "details", label: "Details" },
  { id: "builder", label: "Builder" },
];

export default function PropertyCard({
  property,
  className = "",
  defaultPage = "overview",
}) {
  const [activePage, setActivePage] = useState(defaultPage);

  if (!property) return null;

  return (
    <article className={`property-card ${className}`}>
      <div className="pc-content">
        {activePage === "overview" && (
          <PropertyOverview
            property={property}
            onViewDetails={() => setActivePage("details")}
          />
        )}

        {activePage === "details" && (
          <PropertyDetails
            property={property}
            onBack={() => setActivePage("overview")}
            onViewBuilder={() => setActivePage("builder")}
          />
        )}

        {activePage === "builder" && <BuilderDetails property={property} />}
      </div>

      <nav className="pc-tabs" aria-label="Property information">
        {CARD_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`pc-tab ${activePage === tab.id ? "active" : ""}`}
            onClick={() => setActivePage(tab.id)}
            aria-current={activePage === tab.id ? "page" : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </article>
  );
}