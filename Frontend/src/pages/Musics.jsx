import { useContext, useState, useEffect, useRef, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const Musics = () => {
  const API = import.meta.env.VITE_API_URL;
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [repeatMode, setRepeatMode] = useState(0);
  const [music, setMusic] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createFile, setCreateFile] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [showCreateAlbumModal, setShowCreateAlbumModal] = useState(false);
  const [albumTitle, setAlbumTitle] = useState("");
  const [selectedMusics, setSelectedMusics] = useState([]);
  const [isCreatingAlbum, setIsCreatingAlbum] = useState(false);
  const [createAlbumError, setCreateAlbumError] = useState("");
  const [albums, setAlbums] = useState([]);
  const [showAlbumsModal, setShowAlbumsModal] = useState(false);
  const [viewMode, setViewMode] = useState("tracks");
  const [currentAlbum, setCurrentAlbum] = useState(null);

  const audioRef = useRef(null);
  const progressInterval = useRef(null);
  const handleSongEndRef = useRef(null);

  const { user } = useContext(AuthContext);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createTitle || !createFile) {
      setCreateError("Please provide both a title and an audio file.");
      return;
    }
    try {
      setIsCreating(true);
      setCreateError("");
      const formData = new FormData();
      formData.append("title", createTitle);
      formData.append("music", createFile);

      await axios.post(`${API}/api/music/upload`, formData, {
        withCredentials: true,
      });

      setCreateTitle("");
      setCreateFile(null);
      setShowCreateModal(false);
      getMusic();
    } catch (err) {
      console.log(err);
      setCreateError(err.response?.data?.message || "Failed to create music");
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateAlbumSubmit = async (e) => {
    e.preventDefault();
    if (!albumTitle || selectedMusics.length === 0) {
      setCreateAlbumError(
        "Please provide a title and select at least one track.",
      );
      return;
    }
    try {
      setIsCreatingAlbum(true);
      setCreateAlbumError("");

      await axios.post(
        `${API}/api/music/album`,
        {
          title: albumTitle,
          musicIds: selectedMusics,
        },
        {
          withCredentials: true,
        },
      );

      setAlbumTitle("");
      setSelectedMusics([]);
      setShowCreateAlbumModal(false);
    } catch (err) {
      console.log(err);
      setCreateAlbumError(
        err.response?.data?.message || "Failed to create album",
      );
    } finally {
      setIsCreatingAlbum(false);
    }
  };

  const toggleMusicSelection = (id) => {
    setSelectedMusics((prev) =>
      prev.includes(id) ? prev.filter((mId) => mId !== id) : [...prev, id],
    );
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startProgressTracking = useCallback(() => {
    if (progressInterval.current) clearInterval(progressInterval.current);
    progressInterval.current = setInterval(() => {
      if (audioRef.current && audioRef.current.duration) {
        setProgress(
          (audioRef.current.currentTime / audioRef.current.duration) * 100,
        );
        setCurrentTime(audioRef.current.currentTime);
        setDuration(audioRef.current.duration);
      }
    }, 200);
  }, []);

  const playSong = useCallback(
    (song) => {
      if (!song?.uri) return;

      if (currentSong?._id === song._id && audioRef.current) {
        if (audioRef.current.paused) {
          audioRef.current.play();
          setIsPlaying(true);
          startProgressTracking();
        } else {
          audioRef.current.pause();
          setIsPlaying(false);
          if (progressInterval.current) clearInterval(progressInterval.current);
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
      }
      if (progressInterval.current) clearInterval(progressInterval.current);

      const audio = new Audio(song.uri);
      audioRef.current = audio;

      audio.onended = () => {
        if (handleSongEndRef.current) handleSongEndRef.current();
      };
      audio.addEventListener("loadedmetadata", () => {
        setDuration(audio.duration);
      });

      audio.play();
      setCurrentSong(song);
      setIsPlaying(true);
      setProgress(0);
      setCurrentTime(0);
      startProgressTracking();
    },
    [currentSong, startProgressTracking],
  );

  const playNext = useCallback(() => {
    if (!currentSong || music.length === 0) return;
    const currentIndex = music.findIndex((m) => m._id === currentSong._id);
    const nextIndex = currentIndex + 1;
    if (nextIndex < music.length) {
      playSong(music[nextIndex]);
    } else if (repeatMode === 2) {
      playSong(music[0]);
    } else {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
      if (progressInterval.current) clearInterval(progressInterval.current);
    }
  }, [currentSong, music, repeatMode, playSong]);

  const playPrev = useCallback(() => {
    if (!currentSong || music.length === 0) return;
    const currentIndex = music.findIndex((m) => m._id === currentSong._id);
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      playSong(music[prevIndex]);
    } else if (repeatMode === 2) {
      playSong(music[music.length - 1]);
    } else {
      playSong(music[0]);
    }
  }, [currentSong, music, repeatMode, playSong]);

  handleSongEndRef.current = () => {
    if (repeatMode === 1) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      playNext();
    }
  };

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !currentSong) return;

    if (audioRef.current.paused) {
      audioRef.current.play();
      setIsPlaying(true);
      startProgressTracking();
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
      if (progressInterval.current) clearInterval(progressInterval.current);
    }
  }, [currentSong, startProgressTracking]);

  const toggleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => (prev + 1) % 3);
  }, []);

  const seekTo = useCallback((e) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const MathMax = Math.max;
    const MathMin = Math.min;
    const percentage = MathMax(0, MathMin(1, x / rect.width));
    const newTime = percentage * audioRef.current.duration;
    audioRef.current.currentTime = newTime;
    setProgress(percentage * 100);
    setCurrentTime(newTime);
  }, []);

  const getMusic = async () => {
    try {
      setLoading(true);
      const result = await axios.get(`${API}/api/music`, {
        withCredentials: true,
      });
      setMusic(result.data.musics);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const getAlbums = async () => {
    try {
      const result = await axios.get(`${API}/api/music/albums`, {
        withCredentials: true,
      });
      setAlbums(result.data.albums);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchAndPlayAlbum = async (albumId) => {
    try {
      setLoading(true);
      const result = await axios.get(`${API}/api/music/albums/${albumId}`, {
        withCredentials: true,
      });
      setCurrentAlbum(result.data.album);
      setMusic(result.data.album.musics);
      setViewMode("album");
      setShowAlbumsModal(false);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const backToAllTracks = () => {
    setCurrentAlbum(null);
    setViewMode("tracks");
    getMusic();
  };

  useEffect(() => {
    getMusic();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
      }
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  const getAccentColor = (index) => {
    const hues = [205, 215, 28, 200, 38, 210, 32, 220, 25, 195];
    return hues[index % hues.length];
  };

  return (
    <div className="musics-page">
      <div className="bg-orb bg-orb-1"></div>
      <div className="bg-orb bg-orb-2"></div>
      <div className="bg-orb bg-orb-3"></div>

      <div className="musics-container">
        <header className="musics-header">
          <div className="header-left">
            <div className="logo-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18V5l12-2v13"
                  stroke="url(#logoGrad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="6" cy="18" r="3" fill="url(#logoGrad)" />
                <circle cx="18" cy="16" r="3" fill="url(#logoGrad)" />
                <defs>
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="24" y2="24">
                    <stop stopColor="#0077b6" />
                    <stop offset="1" stopColor="#e85d04" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <h1 className="header-title">
                Welcome back, {user?.username || "Listener"}
              </h1>
              {user?.role === "artist" && (
                <span className="artist-badge">✦ Artist</span>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            {user && (
              <button
                className="create-btn"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  boxShadow: "none",
                }}
                onClick={() => {
                  getAlbums();
                  setShowAlbumsModal(true);
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 19V5a2 2 0 0 1 2-2h13.4a.5.5 0 0 1 .49.6l-2.76 13.8a2 2 0 0 1-1.96 1.6H5a1 1 0 0 1-1-1z" />
                  <path d="M2 21h18" />
                </svg>
                View Albums
              </button>
            )}
            {user && (
              <button
                className="create-btn"
                onClick={() => setShowCreateAlbumModal(true)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
                Create Album
              </button>
            )}
            {user?.role === "artist" && (
              <button
                className="create-btn"
                id="create-music-btn"
                onClick={() => setShowCreateModal(true)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create Music
              </button>
            )}
          </div>
        </header>

        <div className="section-header">
          {viewMode === "album" ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "12px",
                width: "100%",
              }}
            >
              <button
                onClick={backToAllTracks}
                style={{
                  background: "none",
                  border: "none",
                  color: "#48cae4",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                ← Back
              </button>
              <h2 className="section-title">{currentAlbum?.title}</h2>
              <span className="track-count">
                Album by {currentAlbum?.artist?.username} • {music.length}{" "}
                tracks
              </span>
            </div>
          ) : (
            <>
              <h2 className="section-title">All Tracks</h2>
              <span className="track-count">
                {music.length} {music.length === 1 ? "track" : "tracks"}
              </span>
            </>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loader"></div>
            <p>Loading your vibes...</p>
          </div>
        ) : music.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎵</div>
            <h3>No tracks yet</h3>
          </div>
        ) : (
          <div className="music-grid">
            {music.map((m, index) => {
              const isActive = currentSong?._id === m._id;
              const hue = getAccentColor(index);
              return (
                <div
                  key={m._id}
                  className={`music-card ${isActive ? "music-card--active" : ""}`}
                  id={`music-card-${m._id}`}
                  style={{
                    "--card-hue": hue,
                    "--card-accent": `hsl(${hue}, 80%, 65%)`,
                    "--card-accent-dim": `hsl(${hue}, 60%, 20%)`,
                    "--card-glow": `hsl(${hue}, 80%, 50%)`,
                  }}
                >
                  <div className="card-glow"></div>

                  <div className="card-visual" onClick={() => playSong(m)}>
                    <div className="card-visual-bg">
                      <div className="vinyl-ring vinyl-ring-1"></div>
                      <div className="vinyl-ring vinyl-ring-2"></div>
                      <div className="vinyl-ring vinyl-ring-3"></div>
                      <div className="vinyl-center"></div>
                    </div>

                    <div className="play-overlay">
                      {isActive && isPlaying ? (
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <rect x="6" y="4" width="4" height="16" rx="1" />
                          <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                      ) : (
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <polygon points="6,3 20,12 6,21" />
                        </svg>
                      )}
                    </div>

                    {isActive && isPlaying && (
                      <div className="waveform">
                        <span
                          className="wave-bar"
                          style={{ animationDelay: "0s" }}
                        ></span>
                        <span
                          className="wave-bar"
                          style={{ animationDelay: "0.15s" }}
                        ></span>
                        <span
                          className="wave-bar"
                          style={{ animationDelay: "0.3s" }}
                        ></span>
                        <span
                          className="wave-bar"
                          style={{ animationDelay: "0.1s" }}
                        ></span>
                        <span
                          className="wave-bar"
                          style={{ animationDelay: "0.25s" }}
                        ></span>
                      </div>
                    )}
                  </div>

                  <div className="card-info">
                    <h3 className="card-title">{m.title}</h3>
                    <p className="card-artist">
                      {m.artist?.username || "Unknown"}
                    </p>
                  </div>

                  {isActive && (
                    <div className="card-progress-wrap">
                      <div className="card-progress-bar" onMouseDown={seekTo}>
                        <div
                          className="card-progress-fill"
                          style={{
                            width: `${progress}%`,
                            pointerEvents: "none",
                          }}
                        ></div>
                      </div>
                      <div className="card-time">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {currentSong && (
        <div className="bottom-player" id="bottom-player">
          <div className="player-progress" onMouseDown={seekTo}>
            <div
              className="player-progress-fill"
              style={{ width: `${progress}%`, pointerEvents: "none" }}
            ></div>
          </div>

          <div className="player-content">
            <div className="player-info">
              <div className="player-vinyl-thumb">
                <div
                  className={`vinyl-mini ${isPlaying ? "spinning" : ""}`}
                ></div>
              </div>
              <div>
                <p className="player-title">{currentSong.title}</p>
                <p className="player-artist">
                  {currentSong.artist?.username || "Unknown"}
                </p>
              </div>
            </div>

            <div className="player-controls">
              <button
                className="player-btn player-btn--side"
                onClick={playPrev}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <polygon points="19,20 9,12 19,4" />
                  <rect x="5" y="4" width="2" height="16" />
                </svg>
              </button>

              <button
                className="player-btn player-btn--main"
                onClick={togglePlay}
                id="player-toggle-btn"
              >
                {isPlaying ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <polygon points="6,3 20,12 6,21" />
                  </svg>
                )}
              </button>

              <button
                className="player-btn player-btn--side"
                onClick={playNext}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <polygon points="5,4 15,12 5,20" />
                  <rect x="17" y="4" width="2" height="16" />
                </svg>
              </button>

              <button
                className={`player-btn player-btn--side ${repeatMode !== 0 ? "active" : ""}`}
                onClick={toggleRepeatMode}
              >
                {repeatMode === 1 ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="17 1 21 5 17 9"></polyline>
                    <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                    <polyline points="7 23 3 19 7 15"></polyline>
                    <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                    <text
                      x="12"
                      y="15"
                      fontSize="9"
                      fill="currentColor"
                      stroke="none"
                    >
                      1
                    </text>
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="17 1 21 5 17 9"></polyline>
                    <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                    <polyline points="7 23 3 19 7 15"></polyline>
                    <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                  </svg>
                )}
              </button>
            </div>

            <div className="player-time">
              <span>{formatTime(currentTime)}</span>
              <span className="player-time-sep">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}
      {showCreateModal && (
        <div
          className="create-modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="create-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="create-modal-title">Upload New Track</h2>
            <form onSubmit={handleCreateSubmit}>
              <div className="create-form-group">
                <label className="create-form-label">Track Title</label>
                <input
                  type="text"
                  className="create-form-input"
                  placeholder="Enter track name..."
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  disabled={isCreating}
                />
              </div>

              <div className="create-form-group">
                <label className="create-form-label">Audio File</label>
                <input
                  type="file"
                  accept="audio/*"
                  className="create-form-file"
                  onChange={(e) => setCreateFile(e.target.files[0])}
                  disabled={isCreating}
                />
              </div>

              {createError && (
                <p
                  style={{
                    color: "#ef4444",
                    fontSize: "0.85rem",
                    marginTop: "-10px",
                    marginBottom: "10px",
                  }}
                >
                  {createError}
                </p>
              )}

              <div className="create-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isCreating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isCreating}
                >
                  {isCreating ? "Uploading..." : "Upload Track"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showCreateAlbumModal && (
        <div
          className="create-modal-overlay"
          onClick={() => setShowCreateAlbumModal(false)}
        >
          <div className="create-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="create-modal-title">Create New Album</h2>
            <form onSubmit={handleCreateAlbumSubmit}>
              <div className="create-form-group">
                <label className="create-form-label">Album Title</label>
                <input
                  type="text"
                  className="create-form-input"
                  placeholder="Enter album name..."
                  value={albumTitle}
                  onChange={(e) => setAlbumTitle(e.target.value)}
                  disabled={isCreatingAlbum}
                />
              </div>

              <div className="create-form-group">
                <label className="create-form-label">Select Tracks</label>
                <div
                  style={{
                    maxHeight: "200px",
                    overflowY: "auto",
                    background: "rgba(255, 255, 255, 0.03)",
                    borderRadius: "12px",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    padding: "10px",
                  }}
                >
                  {music.length > 0 ? (
                    music.map((m) => (
                      <div
                        key={m._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "8px",
                          borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMusics.includes(m._id)}
                          onChange={() => toggleMusicSelection(m._id)}
                          disabled={isCreatingAlbum}
                          style={{
                            cursor: "pointer",
                            width: "16px",
                            height: "16px",
                          }}
                        />
                        <div
                          style={{ display: "flex", flexDirection: "column" }}
                        >
                          <span style={{ fontSize: "0.9rem", color: "#fff" }}>
                            {m.title}
                          </span>
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: "rgba(255, 255, 255, 0.5)",
                            }}
                          >
                            {m.artist?.username || "Unknown"}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p
                      style={{
                        color: "rgba(255,255,255,0.5)",
                        fontSize: "0.85rem",
                        textAlign: "center",
                        padding: "10px",
                      }}
                    >
                      No tracks available
                    </p>
                  )}
                </div>
              </div>

              {createAlbumError && (
                <p
                  style={{
                    color: "#ef4444",
                    fontSize: "0.85rem",
                    marginTop: "-10px",
                    marginBottom: "10px",
                  }}
                >
                  {createAlbumError}
                </p>
              )}

              <div className="create-modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowCreateAlbumModal(false)}
                  disabled={isCreatingAlbum}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isCreatingAlbum}
                >
                  {isCreatingAlbum ? "Creating..." : "Create Album"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showAlbumsModal && (
        <div
          className="create-modal-overlay"
          onClick={() => setShowAlbumsModal(false)}
        >
          <div className="create-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="create-modal-title">Available Albums</h2>
            <div
              style={{
                maxHeight: "300px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {albums.length > 0 ? (
                albums.map((album) => (
                  <div
                    key={album._id}
                    onClick={() => fetchAndPlayAlbum(album._id)}
                    style={{
                      padding: "16px",
                      background: "rgba(255, 255, 255, 0.03)",
                      borderRadius: "12px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.08)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.03)")
                    }
                  >
                    <h3
                      style={{ margin: 0, fontSize: "1.1rem", color: "#fff" }}
                    >
                      {album.title}
                    </h3>
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontSize: "0.8rem",
                        color: "rgba(255,255,255,0.5)",
                      }}
                    >
                      By {album.artist?.username}
                    </p>
                  </div>
                ))
              ) : (
                <p
                  style={{
                    color: "rgba(255,255,255,0.5)",
                    textAlign: "center",
                  }}
                >
                  No albums found.
                </p>
              )}
            </div>
            <div className="create-modal-actions" style={{ marginTop: "20px" }}>
              <button
                className="btn-cancel"
                onClick={() => setShowAlbumsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Musics;
