import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  LogOut,
  Palette,
  Plus,
  QrCode,
  Settings,
  Store,
} from 'lucide-react';
import type { Establishment, UserProfile } from '../types/menu';

interface TopNavProps {
  establishments: Establishment[];
  activeEstablishment: Establishment;
  user: UserProfile;
  onSelectEstablishment: (id: string) => void;
  onAddEstablishmentClick: () => void;
  onOpenAccountSettings: () => void;
  onLogoutClick: () => void;
  onToggleDesignPanel: () => void;
  isDesignPanelOpen: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  establishments,
  activeEstablishment,
  user,
  onSelectEstablishment,
  onAddEstablishmentClick,
  onOpenAccountSettings,
  onLogoutClick,
  onToggleDesignPanel,
  isDesignPanelOpen,
}) => {
  const [estMenuOpen, setEstMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const estContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        estContainerRef.current &&
        !estContainerRef.current.contains(e.target as Node)
      ) {
        setEstMenuOpen(false);
      }
      if (
        profileContainerRef.current &&
        !profileContainerRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEstMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="top-nav">
      <div className="top-nav__left">
        <div className="brand-mark">
          <span className="brand-mark__icon" aria-hidden="true">
            <QrCode size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-mark__name">QR Menu</span>
        </div>

        <span className="top-nav__divider" aria-hidden="true" />

        <div className="dropdown-anchor" ref={estContainerRef}>
          <button
            type="button"
            className="est-trigger"
            aria-expanded={estMenuOpen}
            aria-label={`Switch establishment, currently ${activeEstablishment.restaurant.name}`}
            onClick={() => {
              setEstMenuOpen((v) => !v);
              setProfileMenuOpen(false);
            }}
          >
            <Store size={15} className="est-trigger__icon" aria-hidden="true" />
            <span className="est-trigger__name">
              {activeEstablishment.restaurant.name}
            </span>
            <ChevronDown
              size={15}
              className={`chevron-icon ${estMenuOpen ? 'is-rotated' : ''}`}
              aria-hidden="true"
            />
          </button>

          {estMenuOpen && (
            <div className="dropdown-panel dropdown-panel--start">
              <div className="dropdown-panel__label">Establishments</div>
              <div className="dropdown-panel__list">
                {establishments.map((est) => {
                  const selected = est.id === activeEstablishment.id;
                  return (
                    <button
                      key={est.id}
                      type="button"
                      className={`dropdown-item ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onSelectEstablishment(est.id);
                        setEstMenuOpen(false);
                      }}
                    >
                      <span className="dropdown-item__avatar">
                        {est.restaurant.logoUrl ? (
                          <img src={est.restaurant.logoUrl} alt="" />
                        ) : (
                          <Store size={14} aria-hidden="true" />
                        )}
                      </span>
                      <span className="dropdown-item__text">
                        <span className="dropdown-item__title">
                          {est.restaurant.name}
                        </span>
                        <span className="dropdown-item__meta">
                          {est.categories.length} categories
                        </span>
                      </span>
                      {selected && (
                        <Check size={15} className="dropdown-item__check" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="dropdown-panel__footer">
                <button
                  type="button"
                  className="dropdown-cta"
                  onClick={() => {
                    setEstMenuOpen(false);
                    onAddEstablishmentClick();
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>Add Establishment</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="top-nav__right">
        <button
          type="button"
          className={`design-toggle-btn ${isDesignPanelOpen ? 'is-active' : ''}`}
          aria-expanded={isDesignPanelOpen}
          aria-label="Toggle Design panel"
          onClick={onToggleDesignPanel}
        >
          <Palette size={16} aria-hidden="true" />
          <span className="design-toggle-btn__label">Design</span>
        </button>

        <div className="dropdown-anchor" ref={profileContainerRef}>
          <button
            type="button"
            className="profile-trigger"
            aria-expanded={profileMenuOpen}
            aria-label={`Account menu for ${user.name}`}
            onClick={() => {
              setProfileMenuOpen((v) => !v);
              setEstMenuOpen(false);
            }}
          >
            <span className="profile-trigger__avatar" aria-hidden="true">
              {user.avatarInitials}
            </span>
            <span className="profile-trigger__name">{user.name}</span>
            <ChevronDown
              size={15}
              className={`chevron-icon ${profileMenuOpen ? 'is-rotated' : ''}`}
              aria-hidden="true"
            />
          </button>

          {profileMenuOpen && (
            <div className="dropdown-panel dropdown-panel--end">
              <div className="dropdown-profile-head">
                <div className="dropdown-profile-head__name">{user.name}</div>
                <div className="dropdown-profile-head__email">{user.email}</div>
              </div>
              <div className="dropdown-panel__list">
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onOpenAccountSettings();
                  }}
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Account Settings</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item dropdown-item--danger"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onLogoutClick();
                  }}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
