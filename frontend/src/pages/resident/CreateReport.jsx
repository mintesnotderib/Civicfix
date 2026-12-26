
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  ImagePlus,
  Map as MapIcon,
  MapPin,
  Navigation,
  Plus,
  Satellite,
  Search,
  Send,
  Trash2,
  Upload,
  X,
  LocateFixed,
} from "lucide-react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import "leaflet/dist/leaflet.css";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Ethiopia-wide map settings.
const INITIAL_MAP_CENTER = [9.145, 40.4897];
const INITIAL_MAP_ZOOM = 6;

const categories = [
  "Roads",
  "Water",
  "Electricity",
  "Waste",
  "Drainage",
  "Streetlights",
  "Other",
];

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Map click handler.
function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      });
    },
  });

  return null;
}

// Update the map when a location is selected.
function MapViewUpdater({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.flyTo(
        [location.latitude, location.longitude],
        16,
        { duration: 1.2 }
      );
    }
  }, [location, map]);

  return null;
}

// Allow users to drag the selected marker.
function DraggableMarker({ location, onSelect }) {
  return (
    <Marker
      position={[location.latitude, location.longitude]}
      draggable
      eventHandlers={{
        dragend(event) {
          const position = event.target.getLatLng();

          onSelect({
            latitude: Number(position.lat.toFixed(6)),
            longitude: Number(position.lng.toFixed(6)),
          });
        },
      }}
    />
  );
}

// Map component.
function ReportMap({ location, setLocation, mapLayer }) {
  return (
    <MapContainer
      center={INITIAL_MAP_CENTER}
      zoom={INITIAL_MAP_ZOOM}
      minZoom={5}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom
      doubleClickZoom
      dragging
      touchZoom
      keyboard
      className="h-[380px] w-full sm:h-[480px] lg:h-[520px]"
    >
      <ZoomControl position="topright" />

      {mapLayer === "street" ? (
        <TileLayer
          key="street"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
      ) : (
        <TileLayer
          key="satellite"
          attribution='Imagery &copy; <a href="https://www.esri.com/">Esri</a> and its imagery providers'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
      )}

      <MapClickHandler onSelect={setLocation} />

      <MapViewUpdater location={location} />

      {location && (
        <DraggableMarker
          location={location}
          onSelect={setLocation}
        />
      )}
    </MapContainer>
  );
}

const CreateReport = () => {
  const previewUrls = useRef([]);
  const searchAbortController = useRef(null);
  const lastSearchTime = useRef(0);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");

  const [location, setLocation] = useState(null);
  const [images, setImages] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [mapLayer, setMapLayer] = useState("street");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Cleanup on component unmount.
  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );

      searchAbortController.current?.abort();
    };
  }, []);

  // Search locations throughout Ethiopia using OpenStreetMap.
  const handleLocationSearch = async () => {
    const rawQuery = searchQuery.trim();

    if (rawQuery.length < 2) {
      setSearchError("Enter at least two characters to search.");
      setSearchResults([]);
      return;
    }

    searchAbortController.current?.abort();

    const controller = new AbortController();
    searchAbortController.current = controller;

    setSearching(true);
    setSearchError("");
    setSearchResults([]);

    try {
      // Respect the public Nominatim usage limit.
      const elapsed = Date.now() - lastSearchTime.current;

      if (elapsed < 1100) {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(
            resolve,
            1100 - elapsed
          );

          controller.signal.addEventListener(
            "abort",
            () => {
              clearTimeout(timeout);
              reject(
                new DOMException("Search cancelled", "AbortError")
              );
            },
            { once: true }
          );
        });
      }

      if (controller.signal.aborted) return;

      lastSearchTime.current = Date.now();

      const params = new URLSearchParams({
        format: "jsonv2",
        q: `${rawQuery}, Ethiopia`,
        countrycodes: "et",
        limit: "8",
        addressdetails: "1",
      });

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
        {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Location search service is unavailable. Please try again."
        );
      }

      const results = await response.json();

      if (controller.signal.aborted) return;

      const formattedResults = results
        .map((result) => ({
          id: result.place_id,
          name: result.display_name,
          latitude: Number(result.lat),
          longitude: Number(result.lon),
          type: result.type,
        }))
        .filter(
          (result) =>
            Number.isFinite(result.latitude) &&
            Number.isFinite(result.longitude)
        );

      setSearchResults(formattedResults);

      if (formattedResults.length === 0) {
        setSearchError(
          "No matching location found in Ethiopia. Try another search."
        );
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setSearchError(
          err.message ||
            "Unable to search locations. Please try again."
        );
      }
    } finally {
      if (searchAbortController.current === controller) {
        setSearching(false);
      }
    }
  };

  // Select a search result.
  const selectSearchResult = (result) => {
    setLocation({
      latitude: result.latitude,
      longitude: result.longitude,
    });

    setAddress(result.name);
    setSearchQuery(result.name);
    setSearchResults([]);
    setSearchError("");
  };

  // Update location from the map.
  const handleMapLocationSelect = (newLocation) => {
    setLocation(newLocation);
  };

  // Image selection and validation.
  const handleImageChange = (event) => {
    setError("");

    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    // Validate all files before creating previews.
    for (const file of selectedFiles) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        setError("Only JPG, PNG, and WebP images are allowed.");
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError("Each image must be smaller than 5 MB.");
        return;
      }
    }

    const validImages = selectedFiles.map((file) => {
      const preview = URL.createObjectURL(file);

      previewUrls.current.push(preview);

      return {
        file,
        preview,
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
      };
    });

    setImages((previous) => [...previous, ...validImages]);
  };

  // Remove an image.
  const removeImage = (imageId) => {
    setImages((previous) => {
      const imageToRemove = previous.find(
        (image) => image.id === imageId
      );

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);

        previewUrls.current = previewUrls.current.filter(
          (url) => url !== imageToRemove.preview
        );
      }

      return previous.filter((image) => image.id !== imageId);
    });
  };

  // Validate report.
  const validateForm = () => {
    if (title.trim().length < 5 || title.trim().length > 120) {
      return "Title must be between 5 and 120 characters.";
    }

    if (
      description.trim().length < 20 ||
      description.trim().length > 2000
    ) {
      return "Description must be between 20 and 2000 characters.";
    }

    if (!category) {
      return "Please select a report category.";
    }

    if (!address.trim()) {
      return "Please enter the issue address.";
    }

    if (!location) {
      return "Please select the issue location on the map.";
    }

    return "";
  };

  // Submit report.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("category", category);

    formData.append(
      "location",
      JSON.stringify({
        address: address.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
      })
    );

    images.forEach((image) => {
      formData.append("images", image.file);
    });

    try {
      setSubmitting(true);

      // Axios automatically sets the multipart boundary.
      await api.post("/reports", formData);

      setSuccess(true);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit your report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Reset the form for another report.
  const handleNewReport = () => {
    previewUrls.current.forEach((url) =>
      URL.revokeObjectURL(url)
    );

    previewUrls.current = [];

    searchAbortController.current?.abort();

    setTitle("");
    setDescription("");
    setCategory("");
    setAddress("");
    setLocation(null);
    setImages([]);
    setSearchQuery("");
    setSearchResults([]);
    setSearchError("");
    setError("");
    setSuccess(false);
    setMapLayer("street");
  };

  if (success) {
    return (
      <DashboardLayout>
        <div className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center">
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-slate-900">
              Report submitted successfully!
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Thank you for helping improve your community. Your report
              has been received and is ready for review.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/resident/dashboard"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Go to dashboard
              </Link>

              <button
                type="button"
                onClick={handleNewReport}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Submit another report
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-7 pb-10">
        {/* Page heading */}
        <div>
          <Link
            to="/resident/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Community reporting
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Report a community issue
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Help improve your community by reporting problems that
            need attention from the local administration.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <CircleAlert size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="ml-auto shrink-0"
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Issue information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="text-lg font-bold text-slate-900">
                  Issue information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Describe the problem you have noticed.
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="report-title"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Report title
                    </label>

                    <input
                      id="report-title"
                      type="text"
                      maxLength={120}
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Example: Damaged road near the main market"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />

                    <p className="mt-1.5 text-right text-xs text-slate-400">
                      {title.length}/120
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="report-category"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Issue category
                    </label>

                    <select
                      id="report-category"
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    >
                      <option value="">Select a category</option>

                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="report-description"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Detailed description
                    </label>

                    <textarea
                      id="report-description"
                      rows={6}
                      maxLength={2000}
                      value={description}
                      onChange={(event) =>
                        setDescription(event.target.value)
                      }
                      placeholder="Explain what happened, where the problem is, and how it affects the community..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />

                    <p className="mt-1.5 text-right text-xs text-slate-400">
                      {description.length}/2000
                    </p>
                  </div>
                </div>
              </section>

              {/* Location */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-2">
                  <MapPin size={19} className="text-emerald-600" />

                  <h2 className="text-lg font-bold text-slate-900">
                    Issue location
                  </h2>
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Select any location in Ethiopia. Search for a place,
                  click the map, or drag the marker to pinpoint the issue.
                </p>

                {/* Address */}
                <div className="mt-5">
                  <label
                    htmlFor="report-address"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Address or area description
                  </label>

                  <input
                    id="report-address"
                    type="text"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Enter city, kebele, street or nearby landmark"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                {/* Search */}
                <div className="mt-5">
                  <label
                    htmlFor="location-search"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Search anywhere in Ethiopia
                  </label>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="location-search"
                        value={searchQuery}
                        onChange={(event) =>
                          setSearchQuery(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            handleLocationSearch();
                          }
                        }}
                        placeholder="City, town, kebele, hospital, school, market..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleLocationSearch}
                      disabled={searching}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Search size={17} />

                      {searching ? "Searching..." : "Find location"}
                    </button>
                  </div>

                  {searchError && (
                    <p className="mt-2 text-sm text-red-600">
                      {searchError}
                    </p>
                  )}

                  {/* Search results */}
                  {searchResults.length > 0 && (
                    <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                      {searchResults.map((result) => (
                        <button
                          key={result.id}
                          type="button"
                          onClick={() => selectSearchResult(result)}
                          className="flex w-full items-start gap-3 border-b border-slate-100 p-4 text-left last:border-0 hover:bg-emerald-50"
                        >
                          <MapPin
                            size={18}
                            className="mt-0.5 shrink-0 text-emerald-600"
                          />

                          <span className="min-w-0 break-words text-sm leading-5 text-slate-700">
                            <span className="block font-semibold text-slate-800">
                              {result.name}
                            </span>

                            <span className="mt-1 block text-xs text-slate-500">
                              OpenStreetMap · {result.type}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Map toolbar */}
                <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-700">
                    Explore the map
                  </p>

                  <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setMapLayer("street")}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
                        mapLayer === "street"
                          ? "bg-white text-emerald-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <MapIcon size={15} />
                      Street
                    </button>

                    <button
                      type="button"
                      onClick={() => setMapLayer("satellite")}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
                        mapLayer === "satellite"
                          ? "bg-white text-emerald-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Satellite size={15} />
                      Satellite
                    </button>
                  </div>
                </div>

                {/* Interactive nationwide map */}
                <div className="relative z-0 w-full overflow-hidden rounded-xl border border-slate-200">
                  <ReportMap
                    location={location}
                    setLocation={handleMapLocationSelect}
                    mapLayer={mapLayer}
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Navigation size={14} className="text-emerald-600" />
                    Drag to explore
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Plus size={14} className="text-emerald-600" />
                    Zoom in
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-emerald-600" />
                    Click to place marker
                  </span>
                </div>

                {/* Selected location */}
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {location ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <CheckCircle2 size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-emerald-800">
                            Location selected
                          </p>

                          <p className="mt-1 break-all text-xs text-slate-500">
                            Latitude: {location.latitude}
                          </p>

                          <p className="text-xs text-slate-500">
                            Longitude: {location.longitude}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            Drag the marker to adjust the exact location.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setLocation(null)}
                        className="self-start text-sm font-semibold text-red-600 hover:text-red-700"
                      >
                        Clear location
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <LocateFixed
                        size={19}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          No location selected
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Search for a location in Ethiopia or click
                          anywhere on the map to place your marker.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Images */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-2">
                  <ImagePlus size={19} className="text-emerald-600" />

                  <h2 className="text-lg font-bold text-slate-900">
                    Attach photos
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Upload up to five photos to help administrators
                  understand the issue.
                </p>

                <label
                  htmlFor="report-images"
                  className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Upload size={22} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    Click to upload photos
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG or WebP · Maximum 5 MB per image
                  </p>

                  <input
                    id="report-images"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={images.length >= MAX_IMAGES}
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {images.length > 0 && (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((image) => (
                      <div
                        key={image.id}
                        className="relative overflow-hidden rounded-xl border border-slate-200"
                      >
                        <img
                          src={image.preview}
                          alt="Selected report attachment"
                          className="h-32 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm hover:bg-red-50"
                          aria-label="Remove image"
                        >
                          <Trash2 size={16} />
                        </button>

                        <div className="truncate px-2 py-2 text-xs text-slate-500">
                          {image.file.name}
                        </div>
                      </div>
                    ))}

                    {images.length < MAX_IMAGES && (
                      <label
                        htmlFor="report-images"
                        className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-emerald-400 hover:text-emerald-600"
                      >
                        <Plus size={22} />

                        <span className="mt-1 text-xs font-medium">
                          Add more
                        </span>
                      </label>
                    )}
                  </div>
                )}

                <p className="mt-3 text-right text-xs text-slate-400">
                  {images.length} of {MAX_IMAGES} images selected
                </p>
              </section>

              {/* Submit */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                  to="/resident/dashboard"
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={17} />

                  {submitting
                    ? "Submitting report..."
                    : "Submit report"}
                </button>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <CircleAlert size={22} />
                </div>

                <h3 className="mt-5 text-lg font-bold">
                  Before submitting
                </h3>

                <ul className="mt-4 space-y-4 text-sm leading-6 text-slate-300">
                  <li className="flex gap-3">
                    <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-400" />
                    Provide a clear and accurate title.
                  </li>

                  <li className="flex gap-3">
                    <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-400" />
                    Explain the issue with enough detail.
                  </li>

                  <li className="flex gap-3">
                    <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-400" />
                    Select the correct location anywhere in Ethiopia.
                  </li>

                  <li className="flex gap-3">
                    <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-400" />
                    Attach photos when possible.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
                <div className="flex items-center gap-2 text-emerald-800">
                  <MapPin size={19} />

                  <h3 className="font-bold">
                    Why location matters
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-6 text-emerald-900/75">
                  Accurate locations help administrators identify the
                  responsible department and help field workers reach
                  the reported issue.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <ImagePlus size={18} className="text-slate-500" />

                  <h3 className="text-sm font-bold text-slate-800">
                    Your attachments
                  </h3>
                </div>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {images.length}/{MAX_IMAGES}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Images selected for this report
                </p>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreateReport;
