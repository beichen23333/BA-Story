import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGES } from "../../shared/texts.js";
import { getPublicAssetUrl } from "../../shared/utils.ts";
import { getResourceData, subscribeResourceData } from "../stores/resourceData.js";

export function Header({ t, language, setLanguage, voiceLanguage, setVoiceLanguage, userName, setUserName, onHome, isClubDetail = false }) {
  const resourceData = useSyncExternalStore(subscribeResourceData, getResourceData, getResourceData);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);
  useEffect(() => {
    if (!settingsOpen) return undefined;
    const closeOnOutside = (event) => { if (!settingsRef.current?.contains(event.target)) setSettingsOpen(false); };
    const closeOnEscape = (event) => { if (event.key === "Escape") setSettingsOpen(false); };
    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [settingsOpen]);
  return (
    <header className="topbar">
      <div className="topbar-background" aria-hidden="true">
        <img className="topbar-corner" src={getPublicAssetUrl("Common_Top_Menu_Bg.png")} alt="" draggable="false" />
        <div className="topbar-background-extension" />
      </div>
      <div className="page-title">{t.pageTitle}</div>
      <div className="topbar-resources" aria-label="资源">
        <div className="topbar-resource-group" aria-label={`体力 ${resourceData.stamina}/${resourceData.maxStamina}`}>
          <img className="topbar-resource-icon stamina-icon" src={getPublicAssetUrl("Common_Icon_Stamina.png")} alt="" draggable="false" />
          <span className="topbar-resource-value">{resourceData.stamina}/{resourceData.maxStamina}</span>
        </div>
        <div className="topbar-resource-group" aria-label={`金币 ${resourceData.gold}`}>
          <img className="topbar-resource-icon gold-icon" src={getPublicAssetUrl("Common_Icon_Gold.png")} alt="" draggable="false" />
          <span className="topbar-resource-value">{resourceData.gold}</span>
        </div>
        <div className="topbar-resource-group" aria-label={`青辉石 ${resourceData.diamond}`}>
          <img className="topbar-resource-icon diamond-icon" src={getPublicAssetUrl("Common_Icon_Diamond.png")} alt="" draggable="false" />
          <span className="topbar-resource-value">{resourceData.diamond}</span>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="topbar-settings-control" ref={settingsRef}>
          <button className="topbar-action-button" type="button" aria-label="设置" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((open) => !open)}>
            <img src={getPublicAssetUrl("Common_Top_Option_Btn.png")} alt="" draggable="false" />
          </button>
          {settingsOpen && <div className="topbar-settings-panel" role="dialog" aria-label="设置">
            <div className="language-control">
              <label htmlFor="page-language">{t.interfaceLanguageLabel}</label>
              <select id="page-language" aria-label={t.languageLabel} value={language} onChange={(event) => setLanguage(event.target.value)}>
                {LANGUAGES.map((item) => <option key={item.code} value={item.code}>{t[`languageName_${item.code}`] || item.label}</option>)}
              </select>
            </div>
            <div className="language-control voice-language-control">
              <label htmlFor="story-voice-language">{t.voiceLanguageLabel}</label>
              <select id="story-voice-language" aria-label={t.voiceLanguageLabel} value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)}>
                {[{ code: "cn", label: t.voiceCn }, { code: "jp", label: t.voiceJp }, { code: "kr", label: t.voiceKr }].map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
              </select>
            </div>
            <div className="username-control">
              <label htmlFor="story-user-name">{t.userNameLabel}</label>
              <input id="story-user-name" aria-label={t.userNameLabel} type="text" maxLength={40} value={userName} onChange={(event) => setUserName(event.target.value)} placeholder={t.userNamePlaceholder || "sensei"} />
            </div>
          </div>}
        </div>
        <button className="topbar-action-button" type="button" aria-label="首页" onClick={onHome}>
          <img src={getPublicAssetUrl("Common_Top_Home_Btn.png")} alt="" draggable="false" />
        </button>
      </div>
    </header>
  );
}
