/**
 * Browser half of the Quick notes bundle.
 *
 * Registers one left-sidebar entry (`sidebar.panellist`) and the main panel it
 * addresses (`main`, keyed by the same id). The panel keeps its text in this
 * browser's local storage, so the plugin needs no Host API and sends nothing
 * anywhere.
 */
window.__ModuleLoader__.load({
  id: '@local/quick-notes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'quick-notes';
    const PANEL_ID = 'quick-notes';
    const STORAGE_KEY = 'dsh-quick-notes/v1';

    const DICTIONARIES = {
      en: {
        'entry.label': 'Quick notes',
        'panel.title': 'Quick notes',
        'panel.subtitle': 'Saves to this browser as you type.',
        'panel.placeholder': 'Jot down findings, follow-ups, snippets…',
        'panel.chars': 'chars',
        'panel.lines': 'lines',
        'panel.copy': 'Copy',
        'panel.copied': 'Copied',
        'panel.copyFailed': 'Copy failed',
        'panel.clear': 'Clear',
        'panel.confirm': 'Confirm',
        'panel.cancel': 'Cancel',
      },
      zh: {
        'entry.label': '快捷便签',
        'panel.title': '快捷便签',
        'panel.subtitle': '边写边保存到当前浏览器。',
        'panel.placeholder': '记下发现、待办、代码片段……',
        'panel.chars': '字',
        'panel.lines': '行',
        'panel.copy': '复制',
        'panel.copied': '已复制',
        'panel.copyFailed': '复制失败',
        'panel.clear': '清空',
        'panel.confirm': '确认清空',
        'panel.cancel': '取消',
      },
    };

    /* ---------------------------------------------------------------- store */

    function readStored() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return typeof raw === 'string' ? raw : '';
      } catch (error) {
        return '';
      }
    }

    function writeStored(value) {
      try {
        if (value === '') window.localStorage.removeItem(STORAGE_KEY);
        else window.localStorage.setItem(STORAGE_KEY, value);
      } catch (error) {
        /* Unavailable storage leaves the textarea working in memory. */
      }
    }

    /* ----------------------------------------------------------------- icon */

    function NoteGlyph(props) {
      const size = typeof props.size === 'number' ? props.size : 16;
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          xmlns: 'http://www.w3.org/2000/svg',
          'aria-hidden': 'true',
          style: { display: 'block' },
        },
        h('path', {
          fillRule: 'evenodd',
          clipRule: 'evenodd',
          fill: 'currentColor',
          d:
            'M4 1.8h8A2.2 2.2 0 0 1 14.2 4v4.9L10.1 14.2H4A2.2 2.2 0 0 1 1.8 12V4A2.2 2.2 0 0 1 4 1.8Z' +
            'M4.3 4.6h6.6v1.5H4.3Z' +
            'M4.3 7.2h6.6v1.5H4.3Z' +
            'M4.3 9.8h3.9v1.5H4.3Z',
        }),
      );
    }

    /* ---------------------------------------------------------------- panel */

    function createPanel(t) {
      const rootStyle = {
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        background: 'var(--dsw-alias-bg-base)',
        color: 'var(--dsw-alias-label-primary)',
      };

      const headerStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '18px 24px 14px',
        flex: '0 0 auto',
      };

      const badgeStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 28,
        height: 28,
        borderRadius: 8,
        flex: '0 0 auto',
        color: 'var(--dsw-alias-brand-primary)',
        background: 'var(--dsw-alias-bg-layer-2)',
        border: '1px solid var(--dsw-alias-border-l1)',
      };

      const titleStyle = { fontSize: 15, fontWeight: 600, lineHeight: '20px' };

      const subtitleStyle = {
        fontSize: 12,
        lineHeight: '17px',
        color: 'var(--dsw-alias-label-secondary)',
      };

      const bodyStyle = {
        display: 'flex',
        flex: '1 1 auto',
        minHeight: 0,
        padding: '0 24px',
      };

      const textareaStyle = {
        flex: '1 1 auto',
        width: '100%',
        minHeight: 220,
        boxSizing: 'border-box',
        resize: 'none',
        padding: '12px 14px',
        borderRadius: 10,
        border: '1px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-bg-layer-1)',
        color: 'inherit',
        fontFamily: 'inherit',
        fontSize: 13,
        lineHeight: 1.7,
        outline: 'none',
        transition: 'border-color 120ms ease',
      };

      const footerStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '12px 24px 20px',
        flex: '0 0 auto',
      };

      const statsStyle = {
        flex: '1 1 auto',
        minWidth: 0,
        fontSize: 12,
        color: 'var(--dsw-alias-label-secondary)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      };

      function buttonStyle(state, danger) {
        const hovered = state.hovered && !state.disabled;
        return {
          height: 28,
          padding: '0 11px',
          borderRadius: 7,
          flex: '0 0 auto',
          fontFamily: 'inherit',
          fontSize: 12,
          fontWeight: 500,
          lineHeight: '1',
          border:
            '1px solid ' +
            (hovered ? 'var(--dsw-alias-border-l2)' : 'var(--dsw-alias-border-l1)'),
          background: hovered
            ? 'var(--dsw-alias-bg-layer-2)'
            : 'var(--dsw-alias-bg-layer-1)',
          color: danger
            ? 'var(--dsw-alias-state-error-primary)'
            : 'var(--dsw-alias-label-primary)',
          opacity: state.disabled ? 0.45 : 1,
          cursor: state.disabled ? 'default' : 'pointer',
          transition: 'border-color 120ms ease, background 120ms ease',
        };
      }

      function QuickNotesPanel() {
        const [text, setText] = React.useState(readStored);
        const [focused, setFocused] = React.useState(false);
        const [copyState, setCopyState] = React.useState('idle');
        const [confirming, setConfirming] = React.useState(false);
        const [hovering, setHovering] = React.useState('');

        const latest = React.useRef(text);
        latest.current = text;
        const timers = React.useRef({});

        React.useEffect(() => {
          const pending = setTimeout(() => writeStored(latest.current), 250);
          return () => clearTimeout(pending);
        }, [text]);

        React.useEffect(
          () => () => {
            writeStored(latest.current);
            if (timers.current.copy) clearTimeout(timers.current.copy);
            if (timers.current.confirm) clearTimeout(timers.current.confirm);
          },
          [],
        );

        function copy() {
          const value = latest.current;
          if (value === '') return;
          const succeed = () => {
            setCopyState('done');
            if (timers.current.copy) clearTimeout(timers.current.copy);
            timers.current.copy = setTimeout(() => setCopyState('idle'), 1600);
          };
          const fail = () => setCopyState('failed');
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(value).then(succeed, fail);
          } else {
            fail();
          }
        }

        function clear() {
          if (!confirming) {
            setConfirming(true);
            if (timers.current.confirm) clearTimeout(timers.current.confirm);
            timers.current.confirm = setTimeout(() => setConfirming(false), 4000);
            return;
          }
          if (timers.current.confirm) clearTimeout(timers.current.confirm);
          setConfirming(false);
          setText('');
          writeStored('');
        }

        const empty = text === '';
        const characters = Array.from(text).length;
        const lines = empty ? 0 : text.split('\n').length;
        const stats =
          characters + ' ' + t('panel.chars') + ' · ' + lines + ' ' + t('panel.lines');
        const copyLabel =
          copyState === 'done'
            ? t('panel.copied')
            : copyState === 'failed'
              ? t('panel.copyFailed')
              : t('panel.copy');

        return h(
          'div',
          { style: rootStyle },
          h(
            'div',
            { style: headerStyle },
            h('span', { style: badgeStyle, 'aria-hidden': 'true' }, h(NoteGlyph, { size: 17 })),
            h(
              'div',
              { style: { minWidth: 0 } },
              h('div', { style: titleStyle }, t('panel.title')),
              h('div', { style: subtitleStyle }, t('panel.subtitle')),
            ),
          ),
          h(
            'div',
            { style: bodyStyle },
            h('textarea', {
              value: text,
              onChange: (event) => setText(event.target.value),
              onFocus: () => setFocused(true),
              onBlur: () => setFocused(false),
              placeholder: t('panel.placeholder'),
              spellCheck: false,
              'aria-label': t('panel.title'),
              style: Object.assign({}, textareaStyle, {
                borderColor: focused
                  ? 'var(--dsw-alias-brand-primary)'
                  : 'var(--dsw-alias-border-l1)',
              }),
            }),
          ),
          h(
            'div',
            { style: footerStyle },
            h('span', { style: statsStyle }, stats),
            h(
              'button',
              {
                type: 'button',
                onClick: copy,
                onMouseEnter: () => setHovering('copy'),
                onMouseLeave: () => setHovering(''),
                disabled: empty,
                style: buttonStyle({ hovered: hovering === 'copy', disabled: empty }, false),
              },
              copyLabel,
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: clear,
                onMouseEnter: () => setHovering('clear'),
                onMouseLeave: () => setHovering(''),
                disabled: empty && !confirming,
                'aria-label': confirming ? t('panel.cancel') : t('panel.clear'),
                style: buttonStyle(
                  { hovered: hovering === 'clear', disabled: empty && !confirming },
                  confirming,
                ),
              },
              confirming ? t('panel.confirm') : t('panel.clear'),
            ),
          ),
        );
      }

      return QuickNotesPanel;
    }

    /* ---------------------------------------------------------------- apply */

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, DICTIONARIES),
          'quick-notes: dictionaries',
        );

        const t = ctx.locale.bind(NS);
        const Panel = createPanel(t);

        // The panel body, keyed by the sidebar entry id it belongs to.
        ctx.effect(
          () =>
            ctx.slots.inject('main', () =>
              ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, Panel),
            ),
          'quick-notes: panel',
        );

        // The left-sidebar entry: its id addresses the `main` panel above.
        ctx.effect(
          () =>
            ctx.slots.inject('sidebar.panellist', () =>
              ctx.slots.register(
                {
                  name: 'sidebar.panellist',
                  id: PANEL_ID,
                  order: 40,
                  label: () => t('entry.label'),
                  locale: NS,
                },
                NoteGlyph,
              ),
            ),
          'quick-notes: sidebar entry',
        );
      },
    };
  },
});
