import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { spokenOption } from './spokenOption';

export default function ColorMicrophone({ options, onSelect }) {
  const { t, i18n } = useTranslation();
  const current = useRef({ options, onSelect });
  useLayoutEffect(() => { current.current = { options, onSelect }; }, [options, onSelect]);
  const [enabled, setEnabled] = useState(false);
  const [notice, setNotice] = useState('');
  const [heard, setHeard] = useState('');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  useEffect(() => {
    if (!enabled || !Recognition) return;
    let closed = false;
    let restart;
    let delay = 300;
    let active;
    const groups = t('ninjaVoiceAliases', { returnObjects: true });

    function start() {
      if (closed) return;
      const session = new Recognition();
      active = session;
      session.lang = i18n.language === 'ger' ? 'de-DE' : 'es-ES';
      session.continuous = true;
      session.maxAlternatives = 5;
      session.interimResults = false;
      let consumed = 0;
      session.onresult = event => {
        if (active !== session || closed) return;
        for (let i = Math.max(consumed, event.resultIndex); i < event.results.length; i++) {
          const result = event.results[i];
          if (!result.isFinal) continue;
          consumed = i + 1;
          delay = 300;
          const { options: visible, onSelect: select } = current.current;
          if (!visible.length) continue;
          const top = result[0].transcript.trim();
          let choice = spokenOption(top, visible, groups, i18n.language);
          if (choice < 0) {
            const candidates = new Set();
            for (let j = 1; j < result.length; j++) {
              const match = spokenOption(result[j].transcript, visible, groups, i18n.language);
              if (match >= 0) candidates.add(match);
            }
            if (candidates.size === 1) choice = candidates.values().next().value;
          }
          setHeard(choice < 0 ? top.slice(0, 60) : '');
          setNotice(choice < 0 ? (top ? 'ninjaVoiceHeard' : 'ninjaVoiceRetry') : '');
          if (choice >= 0) select(choice);
        }
      };
      session.onnomatch = () => {
        if (!closed && active === session) setNotice('ninjaVoiceRetry');
      };
      session.onerror = event => {
        if (closed || active !== session) return;
        if (event.error === 'no-speech') return;
        if (event.error === 'network') {
          delay = Math.min(delay * 2, 10000);
          setNotice('ninjaMicReconnect');
          return;
        }
        closed = true;
        setEnabled(false);
        setNotice(['not-allowed', 'service-not-allowed'].includes(event.error) ? 'ninjaMicDenied' : 'ninjaMicError');
      };
      session.onstart = () => {
        if (!closed && active === session) setNotice(previous => previous === 'ninjaMicReconnect' ? '' : previous);
      };
      session.onend = () => {
        if (closed || active !== session) return;
        active = null;
        restart = window.setTimeout(start, delay);
      };
      try {
        session.start();
      } catch {
        closed = true;
        setEnabled(false);
        setNotice('ninjaMicError');
      }
    }

    start();
    return () => {
      closed = true;
      window.clearTimeout(restart);
      active?.abort();
    };
  }, [enabled, Recognition, i18n.language, t]);

  if (!Recognition) return <span className="ninja-mic-note">{t('ninjaMicUnsupported')}</span>;
  return <>
    <button type="button" className="ninja-mic" aria-pressed={enabled} onClick={() => {
      setNotice('');
      setEnabled(value => !value);
    }}>
      <span aria-hidden="true">🎙️ </span>{t(enabled ? 'ninjaListening' : 'ninjaSpeak')}
    </button>
    {(notice || enabled) && <span className="ninja-mic-note" role="status">{t(notice || 'ninjaVoiceHint', { heard })}</span>}
  </>;
}
ColorMicrophone.propTypes = { options: PropTypes.arrayOf(PropTypes.string).isRequired, onSelect: PropTypes.func.isRequired };
