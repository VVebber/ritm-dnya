"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { topics, type Topic } from "../../shared/types/news";
import { profile, type Profile } from "./profile";

interface ProfileDialogProps {
  today: string;
  value: Profile;
  onSave: (value: Profile) => void;
  onClose: () => void;
}

export function ProfileDialog({ today, value, onSave, onClose }: ProfileDialogProps) {
  const [birth, setBirth] = useState(value.birth);
  const [interests, setInterests] = useState<Topic[]>(value.interests);
  const [birthError, setBirthError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (birth && !profile(birth, today)) {
      setBirthError("Укажите существующую дату с 1 января 1900 года по сегодня.");
      return;
    }
    onSave({ birth, interests });
    dialog.current?.close();
  }

  return <dialog ref={dialog} onClose={onClose} aria-labelledby="profile-title">
    <form onSubmit={saveProfile}>
      <div className="section-head"><h2 id="profile-title">Профиль</h2><button className="quiet" type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button></div>
      <label className="field">Дата рождения<input type="date" min="1900-01-01" max={today} value={birth} onChange={event => { setBirth(event.target.value); setBirthError(""); }} /></label>
      {birthError && <p role="alert">{birthError}</p>}
      <fieldset><legend>Интересы</legend><div className="chips">{topics.map(topic =>
        <button type="button" key={topic} aria-pressed={interests.includes(topic)}
          onClick={() => setInterests(current => current.includes(topic) ? current.filter(item => item !== topic) : [...current, topic])}>{topic}</button>)}</div></fieldset>
      <button className="solid">Сохранить</button>
    </form>
  </dialog>;
}
