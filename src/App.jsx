
import { useEffect, useRef, useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

const games = [
  { name: 'Counter-Strike 2', domain: 'counter-strike.net', emoji: '🎯', color: '#25354d' },
  { name: 'PUBG Mobile', domain: 'pubgmobile.com', emoji: '🪖', color: '#8a6c38' },
  { name: 'Valorant', domain: 'playvalorant.com', emoji: '⚔️', color: '#5d2333' },
  { name: 'Fortnite', domain: 'fortnite.com', emoji: '🪂', color: '#4230a5' },
  { name: 'GTA 6', domain: 'rockstargames.com', emoji: '🚘', color: '#823a9a' },
  { name: 'GTA 5 Online', domain: 'rockstargames.com', emoji: '🚗', color: '#385a83' },
  { name: 'Roblox', domain: 'roblox.com', emoji: '⬜', color: '#27394d' },
  { name: 'Minecraft', domain: 'minecraft.net', emoji: '🧱', color: '#47733e' },
  { name: 'Dota 2', domain: 'dota2.com', emoji: '🛡️', color: '#823d32' },
  { name: 'Standoff 2', domain: 'standoff2.com', emoji: '🔫', color: '#43526d' },
  { name: 'Brawl Stars', domain: 'supercell.com', emoji: '⭐', color: '#a35c22' },
  { name: 'Genshin Impact', domain: 'genshin.hoyoverse.com', emoji: '✨', color: '#537aa4' },
  { name: 'Rust', domain: 'rust.facepunch.com', emoji: '☢️', color: '#74553d' },
  { name: 'EA Sports FC', domain: 'ea.com', emoji: '⚽', color: '#315b43' },
  { name: 'Call of Duty Mobile', domain: 'callofduty.com', emoji: '🎖️', color: '#4d5a48' },
]

const apps = [
  { name: 'ChatGPT', domain: 'chatgpt.com', emoji: '✳️', color: '#087e70' },
  { name: 'TikTok', domain: 'tiktok.com', emoji: '♪', color: '#20202b' },
  { name: 'Telegram', domain: 'telegram.org', emoji: '➤', color: '#168cc4' },
  { name: 'Steam', domain: 'store.steampowered.com', emoji: '⚙️', color: '#24466a' },
  { name: 'Discord', domain: 'discord.com', emoji: '🎮', color: '#5865f2' },
  { name: 'Spotify', domain: 'spotify.com', emoji: '♫', color: '#147b42' },
  { name: 'YouTube', domain: 'youtube.com', emoji: '▶️', color: '#b9232b' },
  { name: 'PlayStation', domain: 'playstation.com', emoji: '🎮', color: '#124c9b' },
  { name: 'Xbox', domain: 'xbox.com', emoji: '✕', color: '#18743c' },
  { name: 'Google Play', domain: 'play.google.com', emoji: '▶️', color: '#4269a8' },
  { name: 'Apple', domain: 'apple.com', emoji: '●', color: '#555b68' },
  { name: 'Netflix', domain: 'netflix.com', emoji: 'N', color: '#9e1d26' },
  { name: 'Claude', domain: 'claude.ai', emoji: '✴️', color: '#9b6549' },
  { name: 'Gemini', domain: 'gemini.google.com', emoji: '✦', color: '#386cb0' },
  { name: 'CapCut', domain: 'capcut.com', emoji: '剪', color: '#444b59' },
]

const categories = ['Ählisi', 'Hasaplar', 'Walýuta', 'Predmetler', 'Sowgatlar']
const quickCatalogItems = [...games, ...apps]

function CatalogTile({ item, onChoose, compact = false }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <button type="button" className={compact ? "catalog-tile quick-catalog-tile" : "catalog-tile"} onClick={() => onChoose(item.name)} aria-label={item.name + ' harytlaryny görmek'}>
      <span className="catalog-tile-art" style={{ '--tile-color': item.color }}>
        {!imageFailed ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="catalog-tile-fallback">{item.emoji}</span>
        )}
        <span className="catalog-tile-shine" />
      </span>
      <span className="catalog-tile-name">{item.name}</span>
    </button>
  )
}

function CatalogRail({ id, title, description, items, onChoose }) {
  const [showAll, setShowAll] = useState(false)
  const visibleItems = showAll ? items : items.slice(0, 5)
  const remainingCount = Math.max(0, items.length - visibleItems.length)

  return (
    <section className="section catalog-rail-section" id={id}>
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <span className="view-all">{items.length} {id === 'games' ? 'oýun' : 'programma'}</span>
      </div>
      <div className="catalog-rail">
        {visibleItems.map((item) => (
          <CatalogTile key={item.name} item={item} onChoose={onChoose} />
        ))}
      </div>
      {items.length > 5 && (
        <button
          type="button"
          className="catalog-show-all"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? 'Az görkez ↑' : 'Ählisini gör (' + remainingCount + ') →'}
        </button>
      )}
    </section>
  )
}


function QuickCatalogStrip({ items, onChoose }) {
  const railRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const [directorySearch, setDirectorySearch] = useState('')
  const [directoryLimit, setDirectoryLimit] = useState(60)

  const featuredItems = items.slice(0, 10)
  const extraItems = items.slice(10)
  const normalizedSearch = directorySearch.trim().toLowerCase()
  const matchingExtraItems = normalizedSearch
    ? extraItems.filter((item) => (
        item.name.toLowerCase().includes(normalizedSearch)
        || item.domain.toLowerCase().includes(normalizedSearch)
      ))
    : extraItems
  const visibleExtraItems = matchingExtraItems.slice(0, directoryLimit)

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return

    const updateArrows = () => {
      setCanScrollLeft(rail.scrollLeft > 4)
      setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4)
    }

    updateArrows()
    rail.addEventListener('scroll', updateArrows, { passive: true })
    window.addEventListener('resize', updateArrows)
    return () => {
      rail.removeEventListener('scroll', updateArrows)
      window.removeEventListener('resize', updateArrows)
    }
  }, [items.length])

  useEffect(() => {
    setDirectoryLimit(60)
  }, [directorySearch])

  const scroll = (direction) => {
    railRef.current?.scrollBy({ left: direction * 360, behavior: 'smooth' })
  }

  const chooseItem = (name) => {
    setDirectoryOpen(false)
    setDirectorySearch('')
    onChoose(name)
  }

  return (
    <section className="quick-catalog-section" aria-label="Популярные игры и приложения">
      {canScrollLeft && (
        <button type="button" className="quick-catalog-arrow quick-catalog-arrow-left" onClick={() => scroll(-1)} aria-label="Прокрутить влево">‹</button>
      )}
      <div className="quick-catalog-rail" ref={railRef}>
        {featuredItems.map((item) => (
          <CatalogTile key={item.name} item={item} compact onChoose={chooseItem} />
        ))}
        {extraItems.length > 0 && (
          <button
            type="button"
            className="quick-catalog-folder"
            aria-expanded={directoryOpen}
            aria-label={`Открыть все остальные игры и приложения: ещё ${extraItems.length}`}
            onClick={() => setDirectoryOpen((current) => !current)}
          >
            <span className="quick-catalog-folder-art">
              <span className="quick-catalog-folder-icons">
                {extraItems.slice(0, 4).map((item) => (
                  <span className="quick-catalog-folder-mini" key={item.name}>
                    <img src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`} alt="" loading="lazy" />
                  </span>
                ))}
              </span>
              <span className="quick-catalog-folder-count">+{extraItems.length}</span>
            </span>
            <span className="quick-catalog-folder-label">Ещё</span>
          </button>
        )}
      </div>
      {canScrollRight && (
        <button type="button" className="quick-catalog-arrow quick-catalog-arrow-right" onClick={() => scroll(1)} aria-label="Прокрутить вправо">›</button>
      )}

      {directoryOpen && (
        <div className="quick-catalog-directory">
          <div className="quick-catalog-directory-heading">
            <div>
              <h3>Все игры и приложения</h3>
              <p>{extraItems.length} дополнительных позиций</p>
            </div>
            <button type="button" className="quick-catalog-directory-close" onClick={() => setDirectoryOpen(false)} aria-label="Закрыть список">✕</button>
          </div>
          <input
            className="quick-catalog-directory-search"
            type="search"
            value={directorySearch}
            onChange={(event) => setDirectorySearch(event.target.value)}
            placeholder="Найти игру или приложение..."
            aria-label="Найти игру или приложение"
          />
          {visibleExtraItems.length > 0 ? (
            <>
              <div className="quick-catalog-directory-grid">
                {visibleExtraItems.map((item) => (
                  <CatalogTile key={item.name} item={item} compact onChoose={chooseItem} />
                ))}
              </div>
              {visibleExtraItems.length < matchingExtraItems.length && (
                <button
                  type="button"
                  className="quick-catalog-directory-more"
                  onClick={() => setDirectoryLimit((current) => current + 60)}
                >
                  Показать ещё {Math.min(60, matchingExtraItems.length - visibleExtraItems.length)}
                </button>
              )}
            </>
          ) : (
            <p className="quick-catalog-directory-empty">Ничего не найдено. Попробуйте другое название.</p>
          )}
          <div className="quick-catalog-directory-footer">
            Показано {visibleExtraItems.length} из {matchingExtraItems.length}
          </div>
        </div>
      )}
    </section>
  )
}

function PromoCarousel({ siteLanguage }) {
  const isRussian = siteLanguage === 'ru'
  const slides = [
    {
      eyebrow: isRussian ? '✨ Новогоднее поздравление от GuArKa' : '✨ GuArKa-dan Täze ýyl gutlagy',
      title: isRussian ? 'С Новым 2027' : 'Täze 2027-nji ýylyňyz',
      accent: isRussian ? 'годом!' : 'gutly bolsun!',
      description: isRussian
        ? 'Желаем вам и вашим близким крепкого здоровья, счастья, благополучия и больших побед. Пусть 2027 год принесёт радость, новые возможности и исполнение желаний!'
        : 'Size we ýakynlaryňyza berk jan saglyk, bagt, rysgal-bereket we uly üstünlikler arzuw edýäris. 2027-nji ýyl şatlykly pursatlary we täze mümkinçilikleri getirsin!',
      action: isRussian ? 'Смотреть товары' : 'Harytlary gör',
      href: '#products',
      icon: '🎆',
      theme: 'new-year',
      isNewYear: true,
    },
    {
      eyebrow: '✦ GuArKa — SANLY OÝUN BAZARY',
      title: 'Oýun dünýäsi',
      accent: 'bir ýerde.',
      description: 'Oýun hasaplaryny, walýutany we sanly sowgatlary bir meýdançada tapyň.',
      action: 'Harytlara geç',
      href: '#products',
      icon: '🎮',
      theme: 'blue',
    },
    {
      eyebrow: '⚡ TÄZE MÜMKINÇILIKLER',
      title: 'Halaýan oýnuň',
      accent: 'üçin hemme zat.',
      description: 'Counter-Strike 2, PUBG Mobile, Valorant we beýleki oýunlar üçin harytlar.',
      action: 'Oýunlary gör',
      href: '#games',
      icon: '⚡',
      theme: 'purple',
    },
    {
      eyebrow: '🛡️ AMAN WE AMATLY SÖWDA',
      title: 'Satyn al we sat',
      accent: 'amatly şertlerde.',
      description: 'GuArKa-da öz harytlaryňy ýerleşdir we alyjylar bilen habarlaş.',
      action: 'Söwda etmäge başla',
      href: '#products',
      icon: '🛡️',
      theme: 'green',
    },
    {
      eyebrow: '🚀 GuArKa BILEN',
      title: 'Oýun tejribäňi',
      accent: 'täze derejä çykar.',
      description: 'Sanly bazary öwren, gerekli harydyňy tap we täze mümkinçilikleri aç.',
      action: 'GuArKa-ny öwren',
      href: '#about',
      icon: '🚀',
      theme: 'gold',
    },
  ]
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [slides.length])

  return (
    <section className="promo-carousel" aria-label="GuArKa täzelikleri">
      {slides.map((slide, index) => (
        <article
          key={slide.theme}
          className={`promo-slide promo-${slide.theme}${index === activeSlide ? ' is-active' : ''}`}
          aria-hidden={index !== activeSlide}
        >
          <div className={`promo-copy${slide.isNewYear ? ' promo-new-year-copy' : ''}`}>
            <span className="promo-eyebrow">{slide.eyebrow}</span>
            <h1>{slide.title} <span>{slide.accent}</span></h1>
            <p>{slide.description}</p>
            {slide.isNewYear && (
              <div className="promo-new-year-signoff">
                {isRussian ? 'С теплом, команда GuArKa ❤️' : 'Mähir bilen, GuArKa topary ❤️'}
                <small>Photo: Paul Fiedler · Unsplash</small>
              </div>
            )}
            <a className="primary-button" href={slide.href}>{slide.action} →</a>
          </div>
          {!slide.isNewYear && (
            <div className="promo-art" aria-hidden="true">
              <span className="promo-art-main">{slide.icon}</span>
              <span className="promo-art-token promo-art-token-one">🎮</span>
              <span className="promo-art-token promo-art-token-two">⚡</span>
              <span className="promo-art-token promo-art-token-three">🏆</span>
              <i />
              <b />
            </div>
          )}
        </article>
      ))}
      <div className="promo-controls" aria-label="Banner saýlamak">
        {slides.map((slide, index) => (
          <button
            key={slide.theme}
            type="button"
            className={index === activeSlide ? 'active' : ''}
            aria-label={`${index + 1}-nji banner`}
            aria-pressed={index === activeSlide}
            onClick={() => setActiveSlide(index)}
          />
        ))}
      </div>
    </section>
  )
}


function SupportCenter({ user, isOperator, initialOrder, initialType, initialTopic, onClose }) {
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [requesterType, setRequesterType] = useState(initialType || 'buyer')
  const [subject, setSubject] = useState(initialOrder ? 'Помощь по заказу: ' + initialOrder.product_name : initialTopic ? 'Пополнение баланса' : '')
  const [openingMessage, setOpeningMessage] = useState(initialOrder ? 'Нужна помощь по этому заказу: ' + initialOrder.product_name : initialTopic || '')
  const [draft, setDraft] = useState('')
  const [showNew, setShowNew] = useState(Boolean(initialOrder || initialTopic))
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [recoveryRequests, setRecoveryRequests] = useState([])
  const [activeRecoveryRequest, setActiveRecoveryRequest] = useState(null)
  const [recoveryView, setRecoveryView] = useState(false)
  const [recoveryLoading, setRecoveryLoading] = useState(false)
  const [recoverySaving, setRecoverySaving] = useState(false)

  const conversationFields = 'id, user_id, requester_type, subject, related_order_id, status, assigned_operator_id, created_at'
  const sortedConversations = [...conversations].sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0))
  const sortedRecoveryRequests = [...recoveryRequests].sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0))

  useEffect(() => {
    let alive = true
    async function refreshConversations() {
      let query = supabase.from('support_conversations')
        .select(conversationFields)
        .order('created_at', { ascending: false })
        .limit(100)
      if (!isOperator) query = query.eq('user_id', user.id)
      const { data, error: loadError } = await query
      if (!alive) return
      if (loadError) setError('Не удалось загрузить обращения в поддержку: ' + russianUiError(loadError, 'Проверьте соединение и повторите попытку.'))
      else setConversations(data || [])
      setLoading(false)
    }
    refreshConversations()
    const channel = supabase.channel('support-inbox-' + user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_conversations' }, refreshConversations)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'support_messages' }, refreshConversations)
      .subscribe()
    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
  }, [user.id, isOperator])

  async function refreshRecoveryRequests() {
    if (!isOperator) return
    setRecoveryLoading(true)
    const { data, error: requestError } = await supabase.functions.invoke('account-support', {
      body: { action: 'list_password_requests' },
    })
    if (requestError || data?.error) {
      setError('Не удалось загрузить запросы на восстановление пароля: ' + russianUiError(data?.error || requestError, 'Проверьте защищённое соединение и попробуйте ещё раз.'))
    } else {
      const rows = data?.requests || []
      setRecoveryRequests(rows)
      if (activeRecoveryRequest?.id) {
        setActiveRecoveryRequest(rows.find((item) => item.id === activeRecoveryRequest.id) || null)
      }
    }
    setRecoveryLoading(false)
  }

  useEffect(() => {
    if (isOperator) refreshRecoveryRequests()
  }, [isOperator])

  async function updateRecoveryRequest(status) {
    if (!activeRecoveryRequest || !isOperator || recoverySaving) return
    setRecoverySaving(true)
    setError('')
    const { data, error: updateError } = await supabase.functions.invoke('account-support', {
      body: { action: 'update_password_request', requestId: activeRecoveryRequest.id, status },
    })
    if (updateError || data?.error) {
      setError('Не удалось изменить статус обращения: ' + russianUiError(data?.error || updateError, 'Проверьте соединение и попробуйте ещё раз.'))
    } else {
      setActiveRecoveryRequest(data.request)
      setRecoveryRequests((current) => current.map((item) => item.id === data.request.id ? data.request : item))
    }
    setRecoverySaving(false)
  }

  useEffect(() => {
    if (!activeConversation?.id) {
      setMessages([])
      return
    }
    let alive = true
    async function loadMessages() {
      const { data, error: loadError } = await supabase.from('support_messages')
        .select('id, conversation_id, sender_id, body, created_at')
        .eq('conversation_id', activeConversation.id)
        .order('created_at', { ascending: true })
      if (!alive) return
      if (loadError) setError('Не удалось загрузить сообщения: ' + russianUiError(loadError, 'Проверьте соединение и попробуйте ещё раз.'))
      else setMessages(data || [])
    }
    loadMessages()
    const channel = supabase.channel('support-chat-' + activeConversation.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'support_messages',
        filter: 'conversation_id=eq.' + activeConversation.id,
      }, (payload) => {
        setMessages((current) => current.some((item) => item.id === payload.new.id) ? current : [...current, payload.new])
      })
      .subscribe()
    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
  }, [activeConversation?.id])

  async function createConversation(event) {
    event.preventDefault()
    const cleanSubject = subject.trim()
    const firstMessage = openingMessage.trim()
    if (cleanSubject.length < 3 || firstMessage.length < 5) {
      setError('Mowzugy we soragyňyzy azyndan 5 harp bilen ýazyň.')
      return
    }
    setSending(true)
    setError('')
    const { data: conversation, error: conversationError } = await supabase
      .from('support_conversations')
      .insert({
        user_id: user.id,
        requester_type: requesterType,
        subject: cleanSubject,
        related_order_id: initialOrder?.id || null,
      })
      .select(conversationFields)
      .single()
    if (conversationError) {
      setError('Не удалось создать обращение: ' + russianUiError(conversationError, 'Проверьте соединение и попробуйте ещё раз.'))
      setSending(false)
      return
    }
    const { data: first, error: messageError } = await supabase
      .from('support_messages')
      .insert({ conversation_id: conversation.id, sender_id: user.id, body: firstMessage })
      .select('id, conversation_id, sender_id, body, created_at')
      .single()
    setConversations((current) => [conversation, ...current.filter((item) => item.id !== conversation.id)])
    setActiveConversation(conversation)
    setShowNew(false)
    setDraft('')
    if (messageError) setError('Обращение создано, но первое сообщение не отправлено: ' + russianUiError(messageError, 'Проверьте соединение и повторите попытку.'))
    else setMessages([first])
    setSending(false)
  }

  async function sendMessage(event) {
    event.preventDefault()
    const body = draft.trim()
    if (!body || !activeConversation || sending) return
    setSending(true)
    setError('')
    const { data, error: sendError } = await supabase.from('support_messages')
      .insert({ conversation_id: activeConversation.id, sender_id: user.id, body })
      .select('id, conversation_id, sender_id, body, created_at')
      .single()
    if (sendError) setError('Hat iberilmedi: ' + sendError.message)
    else {
      setMessages((current) => current.some((item) => item.id === data.id) ? current : [...current, data])
      setDraft('')
    }
    setSending(false)
  }

  async function updateConversation(changes) {
    if (!activeConversation || !isOperator) return
    setError('')
    const { data, error: updateError } = await supabase.from('support_conversations')
      .update(changes)
      .eq('id', activeConversation.id)
      .select(conversationFields)
      .single()
    if (updateError) setError('Не удалось изменить статус обращения: ' + russianUiError(updateError, 'Проверьте соединение и повторите попытку.'))
    else {
      setActiveConversation(data)
      setConversations((current) => current.map((item) => item.id === data.id ? data : item))
    }
  }

  function statusLabel(status) {
    return status === 'open' ? 'Täze' : status === 'in_progress' ? 'Işlenýär' : 'Ýapyldy'
  }

  return (
    <div className="modal-overlay support-overlay" onClick={onClose}>
      <section className="support-modal" onClick={(event) => event.stopPropagation()}>
        <header className="support-header">
          <div>
            <span className="support-kicker">GuArKa · 24/7</span>
            <h2>{isOperator ? 'Operator paneli' : 'Goldaw merkezi'}</h2>
            <p>Goldaw ýüz tutmalary gije-gündiz kabul edilýär. Soragyňyzy şu ýerde ýazyň.</p>
          </div>
          <button className="modal-close" type="button" aria-label="Ýap" onClick={onClose}>×</button>
        </header>

        {error && <p className="auth-error support-error">{error}</p>}

        <div className="support-layout">
          <aside className="support-sidebar">
            <button type="button" className="primary-button support-new-button" onClick={() => { setRecoveryView(false); setActiveRecoveryRequest(null); setActiveConversation(null); setShowNew(true); setError('') }}>
              + Täze ýüz tutma
            </button>
            {isOperator && (
              <>
                <div className="support-list-heading">
                  <strong>Paroly dikeltmek</strong>
                  <span>{recoveryRequests.filter((item) => item.status !== 'resolved').length}</span>
                </div>
                <button
                  type="button"
                  className={'support-thread' + (recoveryView && !activeRecoveryRequest ? ' active' : '')}
                  onClick={() => { setRecoveryView(true); setActiveRecoveryRequest(null); setActiveConversation(null); setShowNew(false); setError(''); refreshRecoveryRequests() }}
                >
                  <strong>🔐 Paroly dikeltmek ýüz tutmalary</strong>
                  <small>{recoveryLoading ? 'Ýüklenýär...' : 'Unudylan açar sözler'}</small>
                </button>
                {recoveryView && sortedRecoveryRequests.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={'support-thread' + (activeRecoveryRequest?.id === item.id ? ' active' : '')}
                    onClick={() => { setActiveRecoveryRequest(item); setActiveConversation(null); setShowNew(false); setError('') }}
                  >
                    <strong>{item.phone}</strong>
                    <small>{item.message.slice(0, 62)}{item.message.length > 62 ? '…' : ''}</small>
                    <span className={'support-status support-status-' + item.status}>{item.status === 'new' ? 'Täze' : item.status === 'in_progress' ? 'Işlenýär' : 'Tamamlandy'}</span>
                  </button>
                ))}
              </>
            )}
            <div className="support-list-heading">
              <strong>{isOperator ? 'Gelýän ýüz tutmalar' : 'Meniň ýüz tutmalarym'}</strong>
              <span>{conversations.length}</span>
            </div>
            {loading ? <p className="auth-description">Ýüklenýär...</p> : conversations.length === 0 ? (
              <p className="auth-description support-empty-list">Entäk ýüz tutma ýok.</p>
            ) : sortedConversations.map((item) => (
              <button
                type="button"
                key={item.id}
                className={'support-thread' + (activeConversation?.id === item.id && !showNew ? ' active' : '')}
                onClick={() => { setRecoveryView(false); setActiveRecoveryRequest(null); setActiveConversation(item); setShowNew(false); setError('') }}
              >
                <strong>{item.subject}</strong>
                <small>{item.requester_type === 'seller' ? 'Satyjy' : 'Alyjy'}{isOperator ? ' · ' + item.user_id.slice(0, 8) : ''}</small>
                <span className={'support-status support-status-' + item.status}>{statusLabel(item.status)}</span>
              </button>
            ))}
          </aside>

          <div className="support-main">
            {recoveryView ? (
              activeRecoveryRequest ? (
                <div className="support-recovery-detail">
                  <span className="support-kicker">Paroly dikeltmek ýüz tutmasy</span>
                  <h3>{activeRecoveryRequest.phone}</h3>
                  <p>{activeRecoveryRequest.message}</p>
                  <small>Gelen wagty: {formatAshgabatDateTime(activeRecoveryRequest.created_at)}</small>
                  {activeRecoveryRequest.operator_note && <p className="support-recovery-note">Bellik: {activeRecoveryRequest.operator_note}</p>}
                  <div className="support-operator-actions" style={{ justifyContent: 'flex-start', marginTop: 18 }}>
                    <button type="button" className="secondary-button" disabled={recoverySaving || activeRecoveryRequest.status === 'in_progress'} onClick={() => updateRecoveryRequest('in_progress')}>Işe almak</button>
                    <button type="button" className="primary-button" disabled={recoverySaving || activeRecoveryRequest.status === 'resolved'} onClick={() => updateRecoveryRequest('resolved')}>{recoverySaving ? '...' : 'Tamamlamak'}</button>
                  </div>
                  <p className="auth-description">Ulanyjynyň şahsyýetini tassyklamazdan öň parolyny üýtgetmäň.</p>
                </div>
              ) : (
                <div className="support-welcome">
                  <div className="support-welcome-icon">🔐</div>
                  <h3>Paroly dikeltmek ýüz tutmalary</h3>
                  <p>Çep tarapdan ýüz tutmany saýlaň. Ulanyjynyň şahsyýetini tassyklap, soňra Admin panelinde täze parol belläp bilersiňiz.</p>
                </div>
              )
            ) : showNew ? (
              <form className="support-new-form" onSubmit={createConversation}>
                <span className="support-kicker">Täze ýüz tutma</span>
                <h3>Size nähili kömek gerek?</h3>
                <label className="auth-field">Men kim?
                  <select value={requesterType} onChange={(event) => setRequesterType(event.target.value)}>
                    <option value="buyer">Men alyjy</option>
                    <option value="seller">Men satyjy</option>
                  </select>
                </label>
                <label className="auth-field">Mowzuk
                  <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={120} placeholder="Mesele barada gysgaça" required />
                </label>
                {initialOrder && (
                  <div className="support-order-context">
                    <strong>Sargyt bilen baglanyşykly</strong>
                    <span>{initialOrder.product_name} · {initialOrder.price} {initialOrder.currency}</span>
                  </div>
                )}
                <label className="auth-field">Habaryňyz
                  <textarea value={openingMessage} onChange={(event) => setOpeningMessage(event.target.value)} maxLength={3000} rows={5} placeholder="Soragyňyzy ýa-da meseläňizi düşündiriň..." required />
                </label>
                <button className="primary-button auth-submit" type="submit" disabled={sending}>{sending ? 'Iberilýär...' : 'Ýüz tutmany iber'}</button>
              </form>
            ) : activeConversation ? (
              <div className="support-conversation">
                <div className="support-chat-heading">
                  <div>
                    <span className="support-kicker">{activeConversation.requester_type === 'seller' ? 'Satyjy' : 'Alyjy'} · {statusLabel(activeConversation.status)}</span>
                    <h3>{activeConversation.subject}</h3>
                    {activeConversation.related_order_id && <small>Sargyt ID: {activeConversation.related_order_id}</small>}
                  </div>
                  {isOperator && (
                    <div className="support-operator-actions">
                      <button type="button" className="secondary-button" onClick={() => updateConversation({ assigned_operator_id: user.id, status: 'in_progress' })}>
                        Özüme bellemek
                      </button>
                      {activeConversation.status === 'closed' ? (
                        <button type="button" className="primary-button" onClick={() => updateConversation({ assigned_operator_id: user.id, status: 'in_progress' })}>Gaýtadan aç</button>
                      ) : (
                        <button type="button" className="secondary-button" onClick={() => updateConversation({ assigned_operator_id: user.id, status: 'closed' })}>Ýapmak</button>
                      )}
                    </div>
                  )}
                </div>
                <div className="support-messages">
                  {messages.length === 0 ? <p className="auth-description">Ilkinji hat garaşylýar...</p> : messages.map((message) => (
                    <div key={message.id} className={'support-message' + (message.sender_id === user.id ? ' mine' : ' theirs')}>
                      <small>{message.sender_id === user.id ? 'Siz' : isOperator ? 'Müşderi' : 'Operator'}</small>
                      <p>{message.body}</p>
                      <time>{formatAshgabatDateTime(message.created_at)}</time>
                    </div>
                  ))}
                </div>
                <form className="support-reply-form" onSubmit={sendMessage}>
                  <textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={3000} rows={2} placeholder={activeConversation.status === 'closed' && !isOperator ? 'Bu ýüz tutma ýapyldy.' : 'Habaryňyzy ýazyň...'} disabled={activeConversation.status === 'closed' && !isOperator} />
                  <button className="primary-button" type="submit" disabled={!draft.trim() || sending || (activeConversation.status === 'closed' && !isOperator)}>{sending ? '...' : 'Iber'}</button>
                </form>
                {activeConversation.status === 'closed' && !isOperator && <p className="auth-description">Täze sorag üçin täze ýüz tutma açyň.</p>}
              </div>
            ) : (
              <div className="support-welcome">
                <div className="support-welcome-icon">🎧</div>
                <h3>{isOperator ? 'Operator iş ýeri' : 'GuArKa goldaw merkezi'}</h3>
                <p>{isOperator ? 'Çep tarapdaky ýüz tutmany saýlaň we alyja ýa-da satyja jogap beriň.' : 'Sorag ýa-da sargyt bilen bagly mesele ýüze çyksa, täze ýüz tutma açyň. Habarlaryňyz şahsy saklanýar.'}</p>
                <button type="button" className="primary-button" onClick={() => setShowNew(true)}>Täze ýüz tutma aç</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}


function TurkmenPhoneField({ value, onChange, placeholder = '6XXXXXXX', autoComplete = 'tel' }) {
  const digits = String(value || '').replace(/[^0-9]/g, '')
  const localNumber = digits.startsWith('993') ? digits.slice(3) : digits

  return (
    <div className="turkmen-phone-input">
      <span className="turkmen-phone-prefix">+993</span>
      <input
        type="tel"
        inputMode="numeric"
        value={localNumber}
        onChange={(event) => onChange('+993' + event.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={8}
        required
      />
    </div>
  )
}

function PasswordRecoveryDialog({ initialPhone, onClose }) {
  const [phone, setPhone] = useState(initialPhone || '+993')
  const [message, setMessage] = useState('Я забыл пароль. Помогите восстановить доступ к аккаунту.')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function submitRequest(event) {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    const { data, error: requestError } = await supabase.functions.invoke('account-support', {
      body: { action: 'submit_password_recovery', phone, message },
    })
    if (requestError || data?.error) {
      setError(russianUiError(data?.error || requestError, 'Не удалось отправить обращение. Проверьте соединение и попробуйте ещё раз.'))
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="modal-overlay recovery-overlay" onClick={onClose}>
      <section className="auth-modal recovery-modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Ýap" onClick={onClose}>×</button>
        <div className="auth-icon">🔐</div>
        <h2>Paroly dikeltmek</h2>
        {sent ? (
          <div className="recovery-success">
            <p className="auth-description">Ýüz tutmaňyz goldaw toparyna iberildi.</p>
            <p>Operator telefon belgiňiz boýunça siziň bilen habarlaşar. Şahsyýetiňiz tassyklanylandan soň administrator täze parol belläp biler.</p>
            <button type="button" className="primary-button auth-submit" onClick={onClose}>Düşnükli</button>
          </div>
        ) : (
          <>
            <p className="auth-description">Telefon belgiňizi we meseläňizi ýazyň. Goldaw topary ýüz tutmaňyzy görer.</p>
            <form onSubmit={submitRequest}>
              <label className="auth-field">Telefon belgisi
                <TurkmenPhoneField value={phone} onChange={setPhone} />
              </label>
              <label className="auth-field">Habaryňyz
                <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} maxLength={1000} required />
              </label>
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" className="primary-button auth-submit" disabled={loading}>{loading ? 'Iberilýär...' : 'Goldawa iber'}</button>
            </form>
            <p className="auth-description recovery-privacy-note">Howpsuzlyk üçin hiç kime köne parolyňyzy ýa-da täze parolyňyzy ibermäň.</p>
          </>
        )}
      </section>
    </div>
  )
}

function MobileBottomNav({ onHome, onSearch, onOrders, onSupport, onProfile, unreadTotal = 0 }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Sahypa nawigasiýasy">
      <button type="button" className="mobile-bottom-item active" onClick={onHome} aria-current="page">
        <svg className="mobile-bottom-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1h-5.2v-6.3H9.3V21H4.1A1.1 1.1 0 0 1 3 19.9z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
          <path d="M10 21v-5.9h4V21" fill="none" stroke="#07152b" strokeWidth="1.3" strokeLinejoin="round"/>
        </svg>
        <span>Baş sahypa</span>
      </button>
      <button type="button" className="mobile-bottom-item" onClick={onSearch}>
        <svg className="mobile-bottom-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8"/>
          <path d="m16 16 4.3 4.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        <span>Gözle</span>
      </button>
      <button type="button" className="mobile-bottom-item" onClick={onOrders}>
        <svg className="mobile-bottom-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.5L21 8H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="9.5" cy="20" r="1.25" fill="currentColor"/>
          <circle cx="18" cy="20" r="1.25" fill="currentColor"/>
        </svg>
        <span>Sargytlar</span>
        {unreadTotal > 0 && <span className="mobile-bottom-badge">{unreadTotal > 9 ? '9+' : unreadTotal}</span>}
      </button>
      <button type="button" className="mobile-bottom-item" onClick={onSupport}>
        <svg className="mobile-bottom-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 13v-1a9 9 0 0 1 18 0v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          <rect x="2.5" y="12" width="4.3" height="7" rx="2" stroke="currentColor" strokeWidth="1.8"/>
          <rect x="17.2" y="12" width="4.3" height="7" rx="2" stroke="currentColor" strokeWidth="1.8"/>
          <path d="M18 19c-.5 2-2.2 2.5-5 2.5h-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          <circle cx="11" cy="21.5" r="1" fill="currentColor"/>
        </svg>
        <span>Goldaw</span>
      </button>
      <button type="button" className="mobile-bottom-item" onClick={onProfile}>
        <svg className="mobile-bottom-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="7.5" r="4" stroke="currentColor" strokeWidth="1.8"/>
          <path d="M4 21v-1.4a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7V21z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>Profil</span>
      </button>
    </nav>
  )
}


/* eslint-disable no-dupe-keys -- Legacy RU_TRANSLATIONS repeats shared UI labels; later entries intentionally override earlier translations. */
const RU_TRANSLATIONS = {
'Oýunlar · Harytlar · Sanly hyzmatlar':'Игры · Товары · Цифровые услуги','Oýunlar':'Игры','Harytlar':'Товары','Nädip işleýär':'Как это работает','Mysallar':'Примеры','Satyjy bol':'Стать продавцом','Operator paneli':'Панель оператора','Admin paneli':'Панель администратора','Çykmak':'Выйти','Giriş':'Войти','Agza bol':'Регистрация','Harytlara geç':'Перейти к товарам','Oýunlary gör':'Смотреть игры','Söwda etmäge başla':'Начать покупки','GuArKa-ny öwren':'Узнать о GuArKa','Oýun dünýäsi':'Мир игр','bir ýerde.':'в одном месте.','Oýun hasaplaryny, walýutany we sanly sowgatlary bir meýdançada tapyň.':'Находите игровые аккаунты, валюту и цифровые подарки на одной площадке.','Halaýan oýnuň':'Всё для любимой игры','üçin hemme zat.':'в одном месте.','Counter-Strike 2, PUBG Mobile, Valorant we beýleki oýunlar üçin harytlar.':'Товары для Counter-Strike 2, PUBG Mobile, Valorant и других игр.','Satyn al we sat':'Покупайте и продавайте','amatly şertlerde.':'на удобных условиях.','GuArKa-da öz harytlaryňy ýerleşdir we alyjylar bilen habarlaş.':'Размещайте товары на GuArKa и общайтесь с покупателями.','Oýun tejribäňi':'Выведи игровой опыт','täze derejä çykar.':'на новый уровень.','Sanly bazary öwren, gerekli harydyňy tap we täze mümkinçilikleri aç.':'Изучайте маркетплейс, находите нужные товары и открывайте новые возможности.','Ählisi':'Все','Ählisini gör':'Показать все','Az görkez':'Свернуть','Hasaplar':'Аккаунты','Walýuta':'Валюта','Predmetler':'Предметы','Sowgatlar':'Подарки','Goldaw merkezi':'Центр поддержки','Täze ýüz tutma':'Новое обращение','Meniň ýüz tutmalarym':'Мои обращения','Gelýän ýüz tutmalar':'Входящие обращения','Paroly dikeltmek':'Восстановление пароля','Unudylan açar sözler':'Забытый пароль','Ýüklenýär...':'Загрузка...','Entäk ýüz tutma ýok.':'Обращений пока нет.','Täze':'Новое','Işlenýär':'В работе','Ýapyldy':'Закрыто','Tamamlandy':'Завершено','Alyjy':'Покупатель','Satyjy':'Продавец','Balansy doldurmak':'Пополнить баланс','Ýeterlik balans ýok!':'Недостаточно средств!','Bu harydy satyn almak üçin balansyňyzy dolduryň.':'Пополните баланс, чтобы купить этот товар.','Mugt':'Бесплатно','Moderasiýa':'Модерация','Bildirişler':'Уведомления','Satyn alyşlar':'Покупки','Sargytlar':'Заказы','Sargyt':'Заказ','Telefon belgisi':'Номер телефона','Açar söz':'Пароль','Adyňyz':'Ваше имя','Ulanyjy ady':'Имя пользователя','Surat goş':'Добавить фото','Haryt goş':'Добавить товар','Harydyň ady':'Название товара','Düşündiriş':'Описание','Kategoriýa':'Категория','Suratlar':'Фотографии','Ugrat':'Отправить','Tassykla':'Подтвердить','Garaşylýar':'Ожидает','Töleg':'Оплата','Esasy menýu':'Главное меню','Ýap':'Закрыть','Dowam et':'Продолжить','Yza':'Назад',"✦ GuArKa — SANLY OÝUN BAZARY":"✦ GuArKa — МАРКЕТПЛЕЙС ИГРОВЫХ ТОВАРОВ","⚡ TÄZE MÜMKINÇILIKLER":"⚡ НОВЫЕ ВОЗМОЖНОСТИ","🛡️ AMAN WE AMATLY SÖWDA":"🛡️ БЕЗОПАСНЫЕ И УДОБНЫЕ ПОКУПКИ","🚀 GuArKa BILEN":"🚀 ВМЕСТЕ С GuArKa","oýun":"игра","programma":"программа","Az görkez ↑":"Свернуть ↑","Ählisini gör (":"Показать все (","GuArKa täzelikleri":"Новости GuArKa","Banner saýlamak":"Выбор баннера","Sargyt boýunça kömek: ":"Помощь по заказу: ","Şu sargyt boýunça kömek gerek: ":"Нужна помощь по этому заказу: ","Goldaw ýüz tutmalaryny ýükläp bolmady: ":"Не удалось загрузить обращения в поддержку: ","Parol dikeltmek ýüz tutmalaryny ýükläp bolmady: ":"Не удалось загрузить запросы на восстановление пароля: ","Ýüz tutmanyň ýagdaýy üýtgedilmedi: ":"Не удалось изменить статус обращения: ","Hatlary ýükläp bolmady: ":"Не удалось загрузить сообщения: ","Mowzugy we soragyňyzy azyndan 5 harp bilen ýazyň.":"Укажите тему и опишите вопрос (не менее 5 символов).","Ýüz tutma döredilmedi: ":"Не удалось создать обращение: ","Ýüz tutma döredildi, ýöne ilkinji hat iberilmedi: ":"Обращение создано, но первое сообщение не отправлено: ","Goldaw ýüz tutmalary gije-gündiz kabul edilýär. Soragyňyzy şu ýerde ýazyň.":"Служба поддержки принимает обращения круглосуточно. Напишите свой вопрос здесь.","Paroly dikeltmek ýüz tutmalary":"Запросы на восстановление пароля","Işe almak":"Взять в работу","Ulanyjynyň şahsyýetini tassyklamazdan öň parolyny üýtgetmäň.":"Не меняйте пароль, пока не подтвердите личность пользователя.","Çep tarapdan ýüz tutmany saýlaň. Ulanyjynyň şahsyýetini tassyklap, soňra Admin panelinde täze parol belläp bilersiňiz.":"Выберите обращение слева. Подтвердите личность пользователя, затем задайте новый пароль в панели администратора.","Size nähili kömek gerek?":"Чем мы можем помочь?","Mesele barada gysgaça":"Кратко опишите проблему","Sargyt bilen baglanyşykly":"Вопрос по заказу","Habaryňyz":"Ваше сообщение","Soragyňyzy ýa-da meseläňizi düşündiriň...":"Опишите свой вопрос или проблему...","Ýüz tutmany iber":"Отправить обращение","Özüme bellemek":"Назначить на себя","Gaýtadan aç":"Переоткрыть","Ýapmak":"Закрыть","Ilkinji hat garaşylýar...":"Ожидается первое сообщение...","Siz":"Вы","Müşderi":"Клиент","Operator":"Оператор","Bu ýüz tutma ýapyldy.":"Это обращение закрыто.","Habaryňyzy ýazyň...":"Введите сообщение...","Täze sorag üçin täze ýüz tutma açyň.":"Чтобы задать новый вопрос, создайте новое обращение.","Operator iş ýeri":"Рабочее место оператора","GuArKa goldaw merkezi":"Центр поддержки GuArKa","Çep tarapdaky ýüz tutmany saýlaň we alyja ýa-da satyja jogap beriň.":"Выберите обращение слева и ответьте покупателю или продавцу.","Sorag ýa-da sargyt bilen bagly mesele ýüze çyksa, täze ýüz tutma açyň. Habarlaryňyz şahsy saklanýar.":"Если у вас возник вопрос или проблема с заказом, создайте обращение. Переписка конфиденциальна.","Täze ýüz tutma aç":"Создать обращение","Açar sözümi ýatdan çykardym. Hasabymy dikeltmäge kömek ediň.":"Я забыл пароль. Помогите восстановить доступ к аккаунту.","Ýüz tutmany iberip bolmady. Täzeden synanyşyň.":"Не удалось отправить обращение. Попробуйте ещё раз.","Ýüz tutmaňyz goldaw toparyna iberildi.":"Ваше обращение отправлено в службу поддержки.","Operator telefon belgiňiz boýunça siziň bilen habarlaşar. Şahsyýetiňiz tassyklanylandan soň administrator täze parol belläp biler.":"Оператор свяжется с вами по номеру телефона. После подтверждения личности администратор сможет установить новый пароль.","Düşnükli":"Понятно","Telefon belgiňizi we meseläňizi ýazyň. Goldaw topary ýüz tutmaňyzy görer.":"Укажите номер телефона и опишите проблему. Служба поддержки получит ваше обращение.","Goldawa iber":"Отправить в поддержку","Howpsuzlyk üçin hiç kime köne parolyňyzy ýa-da täze parolyňyzy ibermäň.":"В целях безопасности никому не сообщайте старый или новый пароль.","Sahypa nawigasiýasy":"Навигация по сайту","Baş sahypa":"Главная","Gözle":"Найти","Goldaw":"Поддержка","Profil":"Профиль","Satyjynyň profilini ýükläp bolmady: ":"Не удалось загрузить профиль продавца: ","Profili ýükläp bolmady: ":"Не удалось загрузить профиль: ","Diňe JPG, PNG ýa-da WEBP suratlaryny ýükläp bolýar.":"Можно загружать только изображения JPG, PNG или WEBP.","Suratyň ölçegi 5 MB-dan uly bolmaly däl.":"Размер изображения не должен превышать 5 МБ.","Surat ýükläp bolmady: ":"Не удалось загрузить изображение: ","Adyňyz 2–50 harp aralygynda bolmaly.":"Имя должно содержать от 2 до 50 символов.","Ulanyjy ady 3–30 nyşan bolmaly; diňe latyn harplary, sanlar we _ ulanyň.":"Имя пользователя должно содержать от 3 до 30 символов: используйте латинские буквы, цифры и знак _.","Özüňiz barada ýazgy 300 harpdan geçmeli däl.":"Описание профиля не должно превышать 300 символов.","Bu ulanyjy ady eýýäm ulanylýar.":"Это имя пользователя уже занято.","Profil saklanmady: ":"Не удалось сохранить профиль: ","Profil saklandy, ýöne giriş maglumatlaryndaky at täzelenmedi. Täzeden gireniňizde profilden okalar.":"Профиль сохранён, но имя в данных для входа не обновилось. При следующем входе оно будет загружено из профиля.","Profiliňiz üstünlikli täzelendi!":"Профиль успешно обновлён!","Teswiri azyndan 5 harp bilen ýazyň.":"Отзыв должен содержать не менее 5 символов.","Bu sargyt üçin eýýäm baha berildi.":"Вы уже оставили отзыв по этому заказу.","Teswir iberilmedi: ":"Не удалось отправить отзыв: ","Teswiriňiz üçin sag boluň!":"Спасибо за ваш отзыв!","Sargytlary ýükläp bolmady: ":"Не удалось загрузить заказы: ","kabul etmek":"принять","ret etmek":"отклонить","ýerine ýetirildi diýip bellemek":"отметить как выполненный","tassyklamak":"подтвердить","Bu sargydy ":"Вы хотите "," isleýärsiňizmi?":" это объявление?","Sargyt ýagdaýyny üýtgetmek başartmady: ":"Не удалось изменить статус заказа: ","Sargyt ýatyryldy. Alyjynyň puly balansyna awtomatiki gaýtaryldy.":"Заказ отменён. Деньги автоматически возвращены на баланс покупателя.","Sargyt tassyklandy. Harydyň bahasy satyjynyň balansyna geçirildi.":"Заказ подтверждён. Стоимость товара зачислена на баланс продавца.","Hyzmat ýerine ýetirildi. Alyjy tassyklansoň, pul satyjynyň balansyna geçiriler.":"Услуга выполнена. Деньги будут зачислены продавцу после подтверждения покупателем.","Oýun hasaby":"Игровой аккаунт","Oýun walýutasy":"Игровая валюта","Oýun predmeti":"Игровой предмет","Oýun harydy":"Игровой товар","Harytlary ýükläp bolmady: ":"Не удалось загрузить товары: ","Balansy doldurmak boýunça ýüz tutma":"Запрос на пополнение баланса","Telefon belgisini halkara görnüşde giriziň. Mysal: +9936XXXXXXX":"Введите номер телефона в международном формате. Например: +9936XXXXXXX","Açar söz azyndan 6 belgiden ybarat bolmaly.":"Пароль должен содержать не менее 6 символов.","Adyňyzy giriziň.":"Введите ваше имя.","Hasap döredildi, ýöne Supabase telefon tassyklamasyny talap edýär. Admin sazlamasynda Phone confirmations öçürilendigini barlamaly.":"Аккаунт создан, но Supabase требует подтверждение телефона. Проверьте, отключено ли Phone confirmations в настройках администратора.","Giriş etmek başartmady. Täzeden synanyşyň.":"Не удалось войти. Попробуйте ещё раз.","Balansy ýükläp bolmady.":"Не удалось загрузить баланс.","Balans üstünlikli dolduryldy. Täze balans: ":"Баланс успешно пополнен. Новый баланс: ","Paroly üýtgedip bolmady.":"Не удалось изменить пароль.","Ulanyjynyň paroly üstünlikli üýtgedildi.":"Пароль пользователя успешно изменён.","Admin maglumatlaryny ýükläp bolmady.":"Не удалось загрузить данные администратора.","Bu ID ýa-da telefon belgisi boýunça ulanyjy tapylmady.":"Пользователь с таким ID или номером телефона не найден.","Ulanyjy maglumatlaryny ýükläp bolmady.":"Не удалось загрузить данные пользователя.","Diňe surat faýlyny saýlaň.":"Выберите файл изображения.","Suraty okap bolmady. Täzeden synanyşyň.":"Не удалось прочитать изображение. Попробуйте ещё раз.","Ähli meýdanlary dogry dolduryň!":"Правильно заполните все поля!","Haryt üýtgedildi. Moderasiýa garaşýar.":"Товар изменён. Ожидает модерации.","Haryt baza goşuldy. Moderasiýa garaşýar.":"Товар добавлен. Ожидает модерации.","Harydy saklap bolmady: ":"Не удалось сохранить товар: ","Näbelli ýalňyşlyk":"Неизвестная ошибка","ýeterlik balans":"недостаточный баланс","Ýeterlik balans ýok. Bu harydy satyn almak üçin balansyňyzy dolduryň.":"Недостаточно средств. Пополните баланс, чтобы купить этот товар.","Bu haryt indi elýeterli däl.":"Этот товар больше недоступен.","Öz harydyňyzy satyn alyp bilmersiňiz.":"Нельзя купить собственный товар.","Sargyt döredilmedi: ":"Не удалось создать заказ: ","Sargydyňyz üstünlikli döredildi!":"Ваш заказ успешно создан!","Bu bildirişi ":"Вы хотите ","Üýtgetmek başartmady: ":"Не удалось изменить: ","Bildiriş tassyklanyldy.":"Объявление одобрено.","Bildiriş ret edildi.":"Объявление отклонено.","Bu harydy pozmak isleýärsiňizmi?":"Вы хотите удалить этот товар?","Dil saýla / Выбор языка":"Выбор языка","Oýunlar · Harytlar · Sanly hyzmatlar":"Игры · Товары · Цифровые услуги","Çykmak":"Выйти","Giriş":"Войти","Admin paneli":"Панель администратора","Operator paneli":"Панель оператора","Esasy menýu":"Главное меню","Oýunlar":"Игры","Nädip işleýär":"Как это работает","Oýunlary we programmalary gözle...":"Поиск игр и приложений...","Oýunlary we programmalary gözle":"Поиск игр и приложений","Kataloga geç":"Перейти в каталог","GuArKa nähili işleýär?":"Как работает GuArKa?","Sanly harytlary tapmak, satmak we satyn almak üçin ýönekeý ädimler.":"Простые шаги для поиска, продажи и покупки цифровых товаров.","Harydy saýla":"Выберите товар","Katalogdan gerek oýun hasabyňy, walýutany ýa-da sanly harydyňy tap.":"Найдите в каталоге нужный игровой аккаунт, валюту или цифровой товар.","Balans bilen töle":"Оплатите с баланса","Satyn alanyňda harydyň bahasy balansyňdan tutulýar. Ýeterlik bolmasa, goldawa ýüz tut.":"При покупке стоимость товара списывается с баланса. Если средств недостаточно, обратитесь в поддержку.","Sargydyňy tamamla":"Завершите заказ","Satyjy sargydy kabul edýär, harydy taýýarlaýar we söwda tamamlanýar.":"Продавец принимает заказ, подготавливает товар, после чего сделка завершается.","Satyjylar üçin:":"Для продавцов:","haryt ýerleşdirmek mugt. Her bildiriş moderasiýa barlagyndan geçýär we diňe tassyklanandan soň katalogda görünýär.":"размещение товаров бесплатно. Каждое объявление проходит модерацию и появляется в каталоге только после одобрения.","Katalog nähili görünýär?":"Как выглядит каталог?","Aşakdaky kartalar hakyky satuw teklibi däl — GuArKa-daky geljekki bildirişleriň nusgasy.":"Карточки ниже — не реальные предложения, а примеры будущих объявлений на GuArKa.","DIŇE GÖRKEZMEK ÜÇIN":"ТОЛЬКО ДЛЯ ДЕМОНСТРАЦИИ","DEMO · SATYLMAÝAR":"ДЕМО · НЕ ПРОДАЁТСЯ","Haryt ýerleşdir":"Разместить товар","Hasap açyp başla":"Создать аккаунт","Meşhur oýunlar":"Популярные игры","Özüňe gerek bolan oýny saýla":"Выберите нужную игру","Meşhur programmalar":"Популярные приложения","Gerekli programmaňy saýla":"Выберите нужное приложение","Oýun harytlary":"Игровые товары","Özüňe gerekli harydy tap":"Найдите нужный товар","Oýun ýa-da haryt gözle...":"Поиск игры или товара...","Harytlar ýüklenýär...":"Загрузка товаров...","Täze satyjy · teswir ýok":"Новый продавец · отзывов пока нет","Satyjynyň profili →":"Профиль продавца →","Başga söz bilen gözläp gör.":"Попробуйте поискать по другому запросу.","Satyjy:":"Продавец:","Profili gör →":"Открыть профиль →","Satyn alanyňyzda harydyň bahasy balansyňyzdan tutulýar. Satyjy sargydy kabul edenden soň, harydy taýýarlaýar.":"При покупке стоимость товара списывается с вашего баланса. После принятия заказа продавец подготовит товар.","ID-ni anyklap beriň":"Уточните мой ID","Salam! Men haryt satyn almak isleýärin, emma balansym ýeterlik däl.":"Здравствуйте! Я хочу купить товар, но на моём балансе недостаточно средств.","Haýyş, balansy doldurmak boýunça kömek ediň.":"Пожалуйста, помогите пополнить баланс.","Reýting":"Рейтинг","Täze satyjy":"Новый продавец","GuArKa-a goşulan senesi:":"Дата регистрации на GuArKa:","Satyjynyň harytlary":"Товары продавца","Häzirlikçe işjeň haryt ýok.":"Пока нет активных товаров.","Soňky alyjylaryň synlary":"Последние отзывы покупателей","Bu satyjy barada entek syn ýok.":"Пока нет отзывов об этом продавце.","Suratyňyzy, adyňyzy we özüňiz barada maglumatlary üýtgediň.":"Измените фотографию, имя и информацию о себе.","Surat ýüklenýär...":"Загрузка изображения...","Özüňiz barada":"О себе","Özüňiz we satýan harytlaryňyz barada gysgaça ýazyň...":"Кратко расскажите о себе и товарах, которые продаёте...","Saklanýar...":"Сохранение...","Üýtgeşmeleri sakla":"Сохранить изменения","Sargyt boýunça çat":"Чат по заказу","Ilkinji haty siz ýazyň.":"Напишите первое сообщение.","Täze bildirişleri barlaň we çap etmäge rugsat beriň.":"Проверяйте новые объявления и разрешайте их публикацию.","Çap edildi":"Опубликовано","Hasaba alnanlar, şu wagt sahypadakylary we şu gün gelenler.":"Зарегистрированные пользователи, посетители сайта сейчас и за сегодня.","⟳ Täzele":"⟳ Обновить","Häzir sahypada":"Сейчас на сайте","Soňky 2 minutda işjeň":"Активны за последние 2 минуты","Şu gün geldiler":"Посетили сегодня","Şu gün":"Сегодня","sessiýalar / hasaplar":"сессии / аккаунты","Sanlar her 60 sekuntda täzelenýär. Onlaýn sany 2 minutlyk işjeňlige görä hasaplanýar.":"Данные обновляются каждые 60 секунд. Количество пользователей онлайн рассчитывается по активности за последние 2 минуты.","GuArKa ID (GK-000001) ýa-da +993 telefon...":"GuArKa ID (GK-000001) или номер +993...","Ulanyjyny ID ýa-da telefon boýunça gözle":"Поиск пользователя по ID или телефону","Gözlenýär...":"Поиск...","Gözleg netijeleri":"Результаты поиска","Soňky hasaba alnanlar":"Последние регистрации","Ulanyjylar ýüklenýär...":"Загрузка пользователей...","Görkezmäge ulanyjy ýok.":"Нет пользователей для отображения.","ID ýok":"Нет ID","Telefon ýok":"Нет телефона","Ulanyjy maglumatlary ýüklenýär...":"Загрузка данных пользователя...","Ýap":"Закрыть","Ýok":"Нет","Entäk giren däl":"Ещё не входил","Telefon tassyklanan":"Телефон подтверждён","Hasap görnüşi":"Тип аккаунта","Adaty ulanyjy":"Обычный пользователь","Ulanyjynyň balansy":"Баланс пользователя","Diňe administrator bu ID boýunça ulanyjynyň balansyna pul goşup biler. Her amal taryhda saklanýar.":"Только администратор может пополнить баланс пользователя по этому ID. Каждая операция сохраняется в истории.","Goşuljak möçber (TMT)":"Сумма пополнения (TMT)","Amalyň düşündirişi":"Описание операции","Goşulýar...":"Пополнение...","＋ Balansa pul goş":"＋ Пополнить баланс","Balans amallarynyň taryhy":"История операций по балансу","Entäk balans doldurylmady.":"Баланс ещё не пополнялся.","Haryt ýerleşdirmändir.":"Товары не размещены.","Sargyt ýok.":"Заказов нет.","Satyjy hökmünde alnan syn":"Отзыв о продавце","Alyjy hökmünde ýazylan syn":"Отзыв покупателя","Teswir ýazylmady":"Комментарий не оставлен","Teswir ýok.":"Отзывов нет.","Howpsuzlyk üçin parol hiç ýerde görkezilmeýär.":"В целях безопасности пароль нигде не отображается.","Täzelenen wagty:":"Время обновления:","Barlag garaşýan bildirişler":"Объявления, ожидающие проверки","Häzirlikçe barlanmadyk bildiriş ýok.":"Нет объявлений, ожидающих проверки.","Ulanyjynyň parolyny üýtgetmek":"Изменение пароля пользователя","Ulanyjynyň telefon belgisini we täze paroly giriziň. Ilki bilen hasabyň eýesiniň şahsyýetini goldaw arkaly tassyklaň.":"Введите номер телефона пользователя и новый пароль. Сначала подтвердите личность владельца аккаунта через поддержку.","Ulanyjynyň telefon belgisi":"Номер телефона пользователя","Täze parol":"Новый пароль","Iň azyndan 6 belgi":"Не менее 6 символов","Üýtgedilýär...":"Изменение...","Täze paroly bellemek":"Установить новый пароль","Ähli sargytlar":"Все заказы","Entek sargyt ýok.":"Заказов пока нет.","Kabul edildi":"Принят","Ret edildi":"Отклонён","Alyjynyň tassyklamagyna garaşýar":"Ожидает подтверждения покупателя","Goldawa ýüz tutuldy":"Передано в поддержку","Bes edildi":"Отменён","Çat":"Чат","Harydy üýtget":"Изменить товар","Satyjy kabineti":"Кабинет продавца","GuArKa-da öz harytlaryňyzy ýerleşdiriň!":"Размещайте свои товары на GuArKa!","Harydyň ady":"Название товара","Oýun":"Игра","Başga":"Другое","Kategoriýa":"Категория","Walýuta":"Валюта","Harydyň suraty (JPG, PNG ýa-da WebP, iň köp 5 MB)":"Изображение товара (JPG, PNG или WebP, до 5 МБ)","Suratyň öňünden görnüşi:":"Предпросмотр изображения:","Suraty aýyr":"Удалить изображение","Harydyň beýany":"Описание товара","Üýtgetmeleri sakla":"Сохранить изменения","Harydy çap et":"Опубликовать товар","Ýatyr":"Отмена","Şahsy kabinet":"Личный кабинет","GuArKa-daky hasabyňyz":"Ваш аккаунт GuArKa","MENIŇ BALANSYM":"МОЙ БАЛАНС","GuArKa hasabyňyzyň serişdeleri":"Средства на вашем счёте GuArKa","Soňky amallar":"Последние операции","ID ýüklenýär...":"Загрузка ID...","Şu ID-ni goldaw ýa-da administrator bilen habarlaşanyňyzda ulanyp bilersiňiz.":"Используйте этот ID при обращении в поддержку или к администратору.","Meniň harytlarym":"Мои товары","Siz entek haryt ýerleşdirmediňiz.":"Вы ещё не разместили товары.","Barlagda":"На проверке","Üýtget":"Изменить","Poz":"Удалить","Meniň sargytlarym":"Мои заказы","Täze bildirişler":"Новые уведомления","Sargydy aç":"Открыть заказ","Sargytlar ýüklenýär...":"Загрузка заказов...","Siz entek sargyt etmediňiz.":"Вы ещё не оформляли заказы.","Satyjynyň jogabyna garaşylýar":"Ожидает ответа продавца","Satyjy kabul etdi":"Продавец принял заказ","Satyjy ret etdi":"Продавец отклонил заказ","Siziň tassyklamagyňyza garaşylýar":"Ожидает вашего подтверждения","Töleg balansyňyza yzyna gaýtaryldy.":"Оплата возвращена на ваш баланс.","Töleg satyja geçirildi.":"Оплата перечислена продавцу.","Barlaň we 3 sagadyň dowamynda jogap beriň.":"Проверьте товар и ответьте в течение 3 часов.","Haryt dogry bolsa tassyklaň. Mesele bar bolsa jedel açyň we goldaw gullugyna ýüz tutuň.":"Если товар соответствует описанию, подтвердите получение. Если возникла проблема, откройте спор и обратитесь в поддержку.","Jogap möhleti:":"Срок ответа:","Sargydy tassykla":"Подтвердить заказ","Goldaw bilen habarlaş":"Связаться с поддержкой","Siz bu satyja baha berdiňiz.":"Вы уже оценили этого продавца.","Satyja baha beriň":"Оцените продавца","ýyldyz":"звёзд","Satyjy we söwda barada pikiriňizi ýazyň...":"Оставьте отзыв о продавце и сделке...","Teswiri iber":"Отправить отзыв","Satyjy bilen habarlaş":"Связаться с продавцом","Meniň harytlaryma gelen sargytlar":"Заказы на мои товары","Harytlaryňyza entek sargyt gelmedi.":"На ваши товары пока нет заказов.","Täze sargyt":"Новый заказ","Töleg alyjy tassyklandan soň balansyňyza geçiriler.":"Оплата поступит на ваш баланс после подтверждения покупателем.","balansyňyza geçirildi.":"зачислено на ваш баланс.","Ýerine ýetirildi":"Выполнено","Alyjy bilen çat":"Чат с покупателем","GuArKa-a goşul!":"Присоединяйтесь к GuArKa!","Hoş geldiňiz!":"Добро пожаловать!","Täze hasabyňyzy dörediň.":"Создайте новый аккаунт.","Hasabyňyza giriň.":"Войдите в аккаунт.","Adyňyzy giriziň":"Введите ваше имя","Açar söz":"Пароль","Garaşyň...":"Подождите...","Hasap döret":"Создать аккаунт","Açar sözüňizi unutdyňyzmy? Goldawa ýazyň":"Забыли пароль? Напишите в поддержку","Hasabyňyz barmy?":"Уже есть аккаунт?","Täze ulanyjy?":"Новый пользователь?","GuArKa bilen söwda et!":"Покупайте и продавайте на GuArKa!","Oýun bazaryna goşul we täze mümkinçilikleri aç.":"Присоединяйтесь к игровому маркетплейсу и открывайте новые возможности.","Başla →":"Начать →","Ähli hukuklar goralan.":"Все права защищены.","Täze":"Новое","Işlenýär":"В работе","Ýapyldy":"Закрыто","Hasaplar":"Аккаунты","Predmetler":"Предметы","Sowgatlar":"Подарки","Balansy doldurmak":"Пополнить баланс","Mugt":"Бесплатно","Moderasiýa":"Модерация","Bildirişler":"Уведомления","Satyn alyşlar":"Покупки","Sargytlar":"Заказы","Sargyt":"Заказ","Telefon belgisi":"Номер телефона","Surat goş":"Добавить фото","Haryt goş":"Добавить товар","Düşündiriş":"Описание","Suratlar":"Фотографии","Ugrat":"Отправить","Tassykla":"Подтвердить","Garaşylýar":"Ожидает","Töleg":"Оплата","Dowam et":"Продолжить","Yza":"Назад","Ählisi":"Все","Ählisini gör":"Показать все"
,"Telefon belgisini halkara görnüşde giriziň. Mysal: +9936XXXXXXX":"Введите номер телефона в международном формате. Например: +9936XXXXXXX","Açar söz azyndan 6 belgiden ybarat bolmaly.":"Пароль должен содержать не менее 6 символов.","Adyňyzy giriziň.":"Введите ваше имя.","Hasap döredildi, ýöne Supabase telefon tassyklamasyny talap edýär. Admin sazlamasynda Phone confirmations öçürilendigini barlamaly.":"Аккаунт создан, но Supabase требует подтверждение телефона. Проверьте, отключено ли подтверждение телефона в настройках Supabase.","Giriş etmek başartmady. Täzeden synanyşyň.":"Не удалось войти. Попробуйте ещё раз.","Balansy ýükläp bolmady.":"Не удалось загрузить баланс.","Balans üstünlikli dolduryldy. Täze balans: ":"Баланс успешно пополнен. Новый баланс: ","Paroly üýtgedip bolmady.":"Не удалось изменить пароль.","Ulanyjynyň paroly üstünlikli üýtgedildi.":"Пароль пользователя успешно изменён.","Admin maglumatlaryny ýükläp bolmady.":"Не удалось загрузить данные администратора.","Bu ID ýa-da telefon belgisi boýunça ulanyjy tapylmady.":"Пользователь с таким ID или номером телефона не найден.","Ulanyjy maglumatlaryny ýükläp bolmady.":"Не удалось загрузить данные пользователя.","Diňe surat faýlyny saýlaň.":"Выберите файл изображения.","Suraty okap bolmady. Täzeden synanyşyň.":"Не удалось прочитать изображение. Попробуйте ещё раз.","Ähli meýdanlary dogry dolduryň!":"Правильно заполните все поля!","Haryt üýtgedildi. Moderasiýa garaşýar.":"Товар изменён. Ожидает модерации.","Haryt baza goşuldy. Moderasiýa garaşýar.":"Товар добавлен. Ожидает модерации.","Harydy saklap bolmady: ":"Не удалось сохранить товар: ","ýeterlik balans":"недостаточный баланс","Ýeterlik balans ýok. Bu harydy satyn almak üçin balansyňyzy dolduryň.":"Недостаточно средств. Пополните баланс, чтобы купить этот товар.","Bu haryt indi elýeterli däl.":"Этот товар больше недоступен.","Öz harydyňyzy satyn alyp bilmersiňiz.":"Нельзя купить собственный товар.","Sargyt döredilmedi: ":"Не удалось создать заказ: ","Sargydyňyz üstünlikli döredildi!":"Ваш заказ успешно создан!","Bildiriş tassyklanyldy.":"Объявление одобрено.","Bildiriş ret edildi.":"Объявление отклонено.","Bu harydy pozmak isleýärsiňizmi?":"Вы хотите удалить этот товар?","Esasy menýu":"Главное меню","GuArKa · GÖRKEZME":"GuArKa · ДЕМОНСТРАЦИЯ","COUNTER-STRIKE 2 · HASAP":"COUNTER-STRIKE 2 · АККАУНТ","CS2 Prime hasaby":"Аккаунт CS2 Prime","Bildiriş kartasynyň nusgasy":"Пример карточки объявления","Bahasy satyjy tarapyndan bellenýär":"Цена устанавливается продавцом","PUBG MOBILE · WALÝUTA":"PUBG MOBILE · ВАЛЮТА","Oýun walýutasy":"Игровая валюта","Haryt maglumatlarynyň nusgasy":"Пример описания товара","Hakyky teklip däl":"Не является реальным предложением","ROBLOX · SANLY HARYT":"ROBLOX · ЦИФРОВОЙ ТОВАР","Sanly sowgat":"Цифровой подарок","Surat, düşündiriş we baha meýdanlary":"Фото, описание и цена товара","SÖWDAŇY BAŞLA":"НАЧНИТЕ ПРОДАВАТЬ","GuArKa-da satyjy bol":"Станьте продавцом на GuArKa","Hasabyňa gir, harydyň suratyny we maglumatlaryny goş. Bildirişiň moderasiýa iberiler; tassyklanandan soň katalogda peýda bolar.":"Войдите в аккаунт, добавьте фото и описание товара. Объявление отправится на модерацию и появится в каталоге после одобрения.","✓ Ýerleşdirmek mugt":"✓ Бесплатное размещение","✓ Moderasiýa arkaly tassyklama":"✓ Проверка модерацией","✓ Alyjylar bilen çat":"✓ Чат с покупателями","Özüňe gerekli harydy tap":"Найдите нужный товар","Profil ýüklenýär...":"Загрузка профиля...","GuArKa-a goşulan senesi:":"Дата регистрации на GuArKa:","Häzirlikçe işjeň haryt ýok.":"Пока нет активных товаров.","Soňky alyjylaryň synlary":"Последние отзывы покупателей","Bu satyjy barada entek syn ýok.":"Пока нет отзывов об этом продавце.","Hatlar ýüklenýär...":"Загрузка сообщений...","Ilkinji haty siz ýazyň.":"Напишите первое сообщение.","Hasaba alnanlar, şu wagt sahypadakylary we şu gün gelenler.":"Зарегистрированные пользователи, посетители сайта сейчас и за сегодня.","⟳ Täzele":"⟳ Обновить","Soňky 2 minutda işjeň":"Активны за последние 2 минуты","Şu gün geldiler":"Посетили сегодня","Şu gün":"Сегодня","sessiýalar / hasaplar":"сессии / аккаунты","Sanlar her 60 sekuntda täzelenýär. Onlaýn sany 2 minutlyk işjeňlige görä hasaplanýar.":"Данные обновляются каждые 60 секунд. Количество пользователей онлайн рассчитывается по активности за последние 2 минуты.","ID ýok":"Нет ID","Telefon ýok":"Нет телефона","Entäk giren däl":"Ещё не входил","Hawa":"Да","Diňe administrator bu ID boýunça ulanyjynyň balansyna pul goşup biler. Her amal taryhda saklanýar.":"Только администратор может пополнить баланс пользователя по этому ID. Каждая операция сохраняется в истории.","Goşuljak möçber (TMT)":"Сумма пополнения (TMT)","Amalyň düşündirişi":"Описание операции","Goşulýar...":"Пополнение...","＋ Balansa pul goş":"＋ Пополнить баланс","Balans amallarynyň taryhy":"История операций по балансу","Entäk balans doldurylmady.":"Баланс ещё не пополнялся.","Haryt ýerleşdirmändir.":"Товары не размещены.","Sargyt ýok.":"Заказов нет.","Satyjy hökmünde alnan syn":"Отзыв о продавце","Alyjy hökmünde ýazylan syn":"Отзыв покупателя","Teswir ýazylmady":"Комментарий не оставлен","Teswir ýok.":"Отзывов нет.","Howpsuzlyk üçin parol hiç ýerde görkezilmeýär.":"В целях безопасности пароль нигде не отображается.","Täzelenen wagty:":"Время обновления:","Barlag garaşýan bildirişler":"Объявления, ожидающие проверки","Häzirlikçe barlanmadyk bildiriş ýok.":"Нет объявлений, ожидающих проверки.","Ulanyjynyň parolyny üýtgetmek":"Изменение пароля пользователя","Ulanyjynyň telefon belgisini we täze paroly giriziň. Ilki bilen hasabyň eýesiniň şahsyýetini goldaw arkaly tassyklaň.":"Введите номер телефона пользователя и новый пароль. Сначала подтвердите личность владельца аккаунта через поддержку.","Ulanyjynyň telefon belgisi":"Номер телефона пользователя","Täze parol":"Новый пароль","Iň azyndan 6 belgi":"Не менее 6 символов","Üýtgedilýär...":"Изменение...","Täze paroly bellemek":"Установить новый пароль","Ähli sargytlar":"Все заказы","Entek sargyt ýok.":"Заказов пока нет.","Çat":"Чат","Satyjy kabineti":"Кабинет продавца","GuArKa-da öz harytlaryňyzy ýerleşdiriň!":"Размещайте свои товары на GuArKa!","Harydyň suraty (JPG, PNG ýa-da WebP, iň köp 5 MB)":"Изображение товара (JPG, PNG или WebP, до 5 МБ)","Suratyň öňünden görnüşi:":"Предпросмотр изображения:","Suraty aýyr":"Удалить изображение","Harydyň beýany":"Описание товара","Şahsy kabinet":"Личный кабинет","GuArKa-daky hasabyňyz":"Ваш аккаунт GuArKa","MENIŇ BALANSYM":"МОЙ БАЛАНС","GuArKa hasabyňyzyň serişdeleri":"Средства на вашем счёте GuArKa","Soňky amallar":"Последние операции","Şu ID-ni goldaw ýa-da administrator bilen habarlaşanyňyzda ulanyp bilersiňiz.":"Используйте этот ID при обращении в поддержку или к администратору.","Barlagda":"На проверке","Meniň sargytlarym":"Мои заказы","Barlaň we 3 sagadyň dowamynda jogap beriň.":"Проверьте товар и ответьте в течение 3 часов.","Haryt dogry bolsa tassyklaň. Mesele bar bolsa jedel açyň we goldaw gullugyna ýüz tutuň.":"Если товар соответствует описанию, подтвердите получение. Если возникла проблема, откройте спор и обратитесь в поддержку.","Jogap möhleti:":"Срок ответа:","Sargydy tassykla":"Подтвердить заказ","Goldaw bilen habarlaş":"Связаться с поддержкой","Satyja baha beriň":"Оцените продавца","ýyldyz":"звёзд","Satyjy we söwda barada pikiriňizi ýazyň...":"Оставьте отзыв о продавце и сделке...","Satyjy bilen habarlaş":"Связаться с продавцом","Harytlaryňyza entek sargyt gelmedi.":"На ваши товары пока нет заказов.","Ýerine ýetirildi":"Выполнено","Alyjy bilen çat":"Чат с покупателем","GuArKa bilen söwda et!":"Покупайте и продавайте на GuArKa!","Oýun bazaryna goşul we täze mümkinçilikleri aç.":"Присоединяйтесь к игровому маркетплейсу и открывайте новые возможности.","Ähli hukuklar goralan.":"Все права защищены."
,
'Mowzuk':'Тема',
'Men kim?':'Кем вы являетесь?',
'Men alyjy':'Я покупатель',
'Men satyjy':'Я продавец',
'Seret →':'Смотреть →',
'Haryt tapylmady':'Товары не найдены',
'Arassala':'Очистить',
'＋ Balansy doldurmak':'＋ Пополнить баланс',
'Synlar':'Отзывы',
'Profili redaktirlemek':'Редактирование профиля',
'Profil suraty':'Фото профиля',
'Ulanyjylar we statistika':'Пользователи и статистика',
'Hasaba alnanlar, şu wagt sahypadakylar we şu gün gelenler.':'Количество зарегистрированных пользователей, посетителей на сайте сейчас и за сегодня.',
'Ulanyjy hasaplary':'Аккаунты пользователей',
'Ulanyjy profili':'Профиль пользователя',
'Haryt':'Товар',
'Syn':'Отзыв',
'Harytlary':'Товары',
'Sargytlary':'Заказы',
'Satyjy synlary':'Отзывы о продавце',
'Tassyklamak':'Одобрить',
'Ret etmek':'Отклонить',
'✏️ Profili redaktirlemek':'✏️ Редактировать профиль',
'Tamamlamak':'Завершить',
'E-poçta':'Электронная почта',
'Sonky giriş':'Последний вход',
'Soňky giriş':'Последний вход',
'💬 Çat':'💬 Чат',
'🔔 Täze bildirişler':'🔔 Новые уведомления',
'✓ Töleg balansyňyza yzyna gaýtaryldy.':'✓ Средства возвращены на ваш баланс.',
'✓ Töleg satyja geçirildi.':'✓ Средства перечислены продавцу.',
'🎧 Goldaw bilen habarlaş':'🎧 Связаться с поддержкой',
'✓ Ýerine ýetirildi':'✓ Выполнено',
'✓ Sargydy tassykla':'✓ Подтвердить заказ',
'✓ Kabul etmek':'✓ Принять',
'✕ Ret etmek':'✕ Отклонить',
'🎧 Goldaw':'🎧 Поддержка',
'+ Täze ýüz tutma':'+ Новое обращение',
'🔐 Paroly dikeltmek ýüz tutmalary':'🔐 Запросы на восстановление пароля',
'Paroly dikeltmek ýüz tutmasy':'Запрос на восстановление пароля',
'Hasaba alnanlar':'Зарегистрированные пользователи',
'Ulanyjy':'Пользователь',
'Balansy dolduryp bolmady.':'Не удалось пополнить баланс.',
'Ulanyjyny tapyp bolmady.':'Пользователь не найден.',
'Pozup bolmady:':'Не удалось удалить:',
'Harydyň öňünden görnüşi':'Предпросмотр товара',
'Haryt barada maglumat...':'Описание товара...',
'💾 Üýtgetmeleri sakla':'💾 Сохранить изменения',
'🚀 Harydy çap et':'🚀 Опубликовать товар',
'★ Teswiri iber':'★ Отправить отзыв',
'Iberilýär...':'Отправка...',
'harytlaryny görmek':'посмотреть товары',
'Ýapmak':'Закрыть',
'Gözleg netijeleri':'Результаты поиска',
'Soňky hasaba alnanlar':'Последние зарегистрированные',
'Görkezmäge ulanyjy ýok.':'Нет пользователей для отображения.',
'ID ýok':'Нет ID',
'Telefon ýok':'Нет телефона',
'Ýok':'Нет',
'Hawa':'Да',
'Ýüklenýär...':'Загрузка...',
'Ýüklenýär':'Загрузка',
'Gözlenýär...':'Поиск...',
'Gözle':'Найти',
'Täzele':'Обновить'
,
'© 2026 GuArKa. Ähli hukuklar goralan.':'© 2026 GuArKa. Все права защищены.'

  ,'Satyn almak':'Купить'
  ,'🛒 Satyn almak':'🛒 Купить'
  ,'Satyjy:':'Продавец:'
  ,'Profili gör':'Посмотреть профиль'
  ,'Profili gör →':'Посмотреть профиль →'
  ,'Jemi hasaba alnan':'Всего зарегистрировано'
  ,'Hasaba alnan':'Зарегистрировано'
  ,'Salam! Men balansymy doldurmak isleýärin.':'Здравствуйте! Я хочу пополнить баланс.'
  ,'Meniň GuArKa ID:':'Мой GuArKa ID:'
  ,'Salam! Men haryt satyn almak isleýärin, emma balansym ýeterlik däl.':'Здравствуйте! Я хочу купить товар, но средств на балансе недостаточно.'
  ,'Haýyş, balansy doldurmak boýunça kömek ediň.':'Пожалуйста, помогите пополнить баланс.'
  ,'Biz bilen habarlaşyň':'Связаться с нами'
  ,'Teklipleriňiz we arzuw-islegleriňiz biziň üçin möhüm. Bize Telegram arkaly ýazyň.':'Ваши предложения и пожелания важны для нас. Напишите нам в Telegram.'
  ,'RESMI KANAL':'ОФИЦИАЛЬНЫЙ КАНАЛ'
  ,'Resmi Telegram kanalymyz':'Наш официальный Telegram-канал'
  ,'GuArKa-nyň täzelikleri, bildirişleri we möhüm habarlary.':'Новости, объявления и важная информация GuArKa.'
  ,'Telegram kanalyna geç':'Перейти в Telegram-канал'
  ,'ŞAHSY HABARLAŞYK':'ЛИЧНАЯ СВЯЗЬ'
  ,'Administrator bilen habarlaşyň':'Связаться с администратором'
  ,'Soraglar, teklipler, arzuw-islegler we hyzmatdaşlyk boýunça ýazyň.':'Пишите по вопросам, предложениям, пожеланиям и сотрудничеству.'
  ,'Administratora ýaz':'Написать администратору'
};
/* eslint-enable no-dupe-keys */
const TM_EXTRA_TRANSLATIONS = {
  'Помощь по заказу: ':'Sargyt boýunça kömek: ',
  'Пополнение баланса':'Balansy doldurmak',
  'Нужна помощь по этому заказу: ':'Bu sargyt boýunça kömek gerek: ',
  'Не удалось загрузить обращения в поддержку: ':'Goldaw ýüz tutmalaryny ýükläp bolmady: ',
  'Проверьте соединение и повторите попытку.':'Internet birikmesini barlaň we täzeden synanyşyň.',
  'Не удалось загрузить запросы на восстановление пароля: ':'Paroly dikeltmek boýunça ýüz tutmalary ýükläp bolmady: ',
  'Проверьте защищённое соединение и попробуйте ещё раз.':'Goragly birikmäni barlaň we täzeden synanyşyň.',
  'Не удалось изменить статус обращения: ':'Ýüz tutmanyň ýagdaýyny üýtgedip bolmady: ',
  'Проверьте соединение и попробуйте ещё раз.':'Birikmäni barlaň we täzeden synanyşyň.',
  'Не удалось загрузить сообщения: ':'Habarlar ýükläp bolmady: ',
  'Не удалось создать обращение: ':'Ýüz tutmany döredip bolmady: ',
  'Я забыл пароль. Помогите восстановить доступ к аккаунту.':'Parolymy unuttum. Hasabyma girişi dikeltmäge kömek ediň.',
  'Не удалось отправить обращение. Проверьте соединение и попробуйте ещё раз.':'Ýüz tutmany iberip bolmady. Birikmäni barlaň we täzeden synanyşyň.',
  'Не удалось удалить:':'Pozup bolmady:',
  'Продавец:':'Satyjy:',
  'Мой GuArKa ID:':'Meniň GuArKa ID:',
  'Не удалось выполнить запрос. Попробуйте ещё раз.':'Talaby ýerine ýetirip bolmady. Täzeden synanyşyň.',
  'Не удалось подключиться к серверной функции. Откройте GuArKa по защищённому HTTPS-адресу и повторите запрос.':'Serwer hyzmatyna birigip bolmady. GuArKa-ny goragly HTTPS salgysyndan açyň we täzeden synanyşyň.',
  'Не удалось связаться с сервером. Проверьте подключение к интернету и повторите запрос.':'Serwer bilen habarlaşyp bolmady. Internet birikmesini barlaň we täzeden synanyşyň.',
  'Для выполнения действия необходимо войти в аккаунт.':'Bu hereketi ýerine ýetirmek üçin hasaba girmeli.',
  'Сессия истекла. Войдите в аккаунт заново.':'Sessiýanyň möhleti gutardy. Hasaba täzeden giriň.',
  'У вашего аккаунта нет прав на выполнение этого действия.':'Hasabyňyzda bu hereketi ýerine ýetirmek üçin hukuk ýok.',
  'Искать пользователей может только администратор.':'Ulanyjylary diňe administrator gözläp biler.',
  'Просматривать статистику может только администратор.':'Statistikany diňe administrator görüp biler.',
  'Просматривать данные пользователя может только администратор.':'Ulanyjynyň maglumatlaryny diňe administrator görüp biler.',
  'Не удалось выполнить поиск по GuArKa ID.':'GuArKa ID boýunça gözleg geçirip bolmady.',
  'Не удалось выполнить поиск по профилям пользователей.':'Ulanyjy profilleri boýunça gözleg geçirip bolmady.',
  'Аккаунт пользователя не найден.':'Ulanyjynyň hasaby tapylmady.',
  'Не удалось загрузить профиль пользователя.':'Ulanyjynyň profili ýükläp bolmady.',
  'Не удалось загрузить баланс пользователя.':'Ulanyjynyň balansyny ýükläp bolmady.',
  'Не удалось загрузить историю операций.':'Amallaryň taryhyny ýükläp bolmady.',
  'Пополнять баланс пользователей может только администратор.':'Ulanyjylaryň balansyny diňe administrator dolduryp biler.',
  'Пользователь с таким GuArKa ID не найден.':'Şeýle GuArKa ID-li ulanyjy tapylmady.',
  'Не удалось найти этот GuArKa ID.':'Bu GuArKa ID tapylmady.',
  'Некорректный идентификатор пользователя.':'Ulanyjynyň şahsy belgisi nädogry.',
  'Этот способ запроса не поддерживается.':'Talabyň bu görnüşi goldanylmaýar.',
  'Сервер получил запрос в неверном формате.':'Serwer talaby nädogry formatda aldy.',
  'Браузер заблокировал запрос к серверу. Откройте защищённую HTTPS-версию GuArKa и повторите попытку.':'Brauzer serwere iberilen talaby bloklady. GuArKa-ny goragly HTTPS arkaly açyň we täzeden synanyşyň.',
  'Не удалось подтвердить вход. Войдите в аккаунт заново.':'Girişi tassyklap bolmady. Hasaba täzeden giriň.',
  'Недостаточно прав для выполнения этого действия.':'Bu hereketi ýerine ýetirmek üçin hukuk ýeterlik däl.',
  'Сервер не ответил вовремя. Повторите попытку.':'Serwer wagtynda jogap bermedi. Täzeden synanyşyň.',
  'укажите ID':'ID-ni görkeziň',
  'Не удалось загрузить профиль продавца: ':'Satyjynyň profilini ýükläp bolmady: ',
  'Попробуйте ещё раз.':'Ýene bir gezek synanyşyň.',
  'Не удалось загрузить профиль: ':'Profili ýükläp bolmady: ',
  'Не удалось загрузить фотографию: ':'Suraty ýükläp bolmady: ',
  'Проверьте файл и попробуйте ещё раз.':'Faýly barlaň we täzeden synanyşyň.',
  'Это имя пользователя уже занято.':'Bu ulanyjy ady eýýäm ulanylýar.',
  'Не удалось сохранить профиль: ':'Profili ýazdyryp bolmady: ',
  'Проверьте данные и попробуйте ещё раз.':'Maglumatlary barlaň we täzeden synanyşyň.',
  'Вы уже оставили отзыв по этому заказу.':'Bu sargyt boýunça eýýäm teswir galdyrdyňyz.',
  'Не удалось отправить отзыв: ':'Teswiri iberip bolmady: ',
  'Не удалось загрузить заказы: ':'Sargytlary ýükläp bolmady: ',
  'Не удалось отправить сообщение: ':'Habary iberip bolmady: ',
  'Не удалось загрузить товары: ':'Harytlary ýükläp bolmady: ',
  'Запрос на пополнение баланса':'Balansy doldurmak üçin ýüz tutma',
  'Закрытая панель управления | GuArKa':'Ýapyk dolandyryş paneli | GuArKa',
  'Не удалось войти. Проверьте номер телефона и пароль.':'Giriş başartmady. Telefon belgisini we paroly barlaň.',
  'Не удалось загрузить баланс. Проверьте соединение и повторите попытку.':'Balansy ýükläp bolmady. Birikmäni barlaň we täzeden synanyşyň.',
  'Не удалось пополнить баланс. Проверьте данные и повторите попытку.':'Balansy dolduryp bolmady. Maglumatlary barlaň we täzeden synanyşyň.',
  'Не удалось изменить пароль. Проверьте данные и повторите попытку.':'Paroly üýtgedip bolmady. Maglumatlary barlaň we täzeden synanyşyň.',
  'Не удалось загрузить статистику. Проверьте защищённое соединение и повторите попытку.':'Statistikany ýükläp bolmady. Goragly birikmäni barlaň we täzeden synanyşyň.',
  'Не удалось загрузить споры: ':'Jedelleri ýükläp bolmady: ',
  'Для завершения спора укажи решение минимум в 3 символах.':'Jedeli tamamlamak üçin azyndan 3 belgiden ybarat çözgüt giriziň.',
  'Не удалось выполнить поиск пользователя. Проверьте GuArKa ID и защищённое соединение.':'Ulanyjyny gözläp bolmady. GuArKa ID-ni we goragly birikmäni barlaň.',
  'Пользователь с ID или номером телефона ':'Şu ID ýa-da telefon belgisi boýunça ulanyjy ',
  ' не найден.':' tapylmady.',
  'Не удалось загрузить карточку пользователя. Попробуйте ещё раз.':'Ulanyjynyň maglumat kartasyny ýükläp bolmady. Täzeden synanyşyň.',
  'Не удалось сохранить товар: ':'Harydy ýazdyryp bolmady: ',
  'Проверьте данные объявления и попробуйте ещё раз.':'Bildirişiň maglumatlaryny barlaň we täzeden synanyşyň.',
  'Проверьте баланс и попробуйте ещё раз.':'Balansy barlaň we täzeden synanyşyň.',
  'Не удалось выполнить действие. Повторите попытку.':'Hereketi ýerine ýetirip bolmady. Täzeden synanyşyň.',
  'Пока нет оценок':'Häzirlikçe baha ýok',
  'Средняя оценка ':'Ortaça baha ',
  ' Последнее обновление: ':' Soňky täzelenen wagty: ',
  'Загрузка…':'Ýüklenýär…',
  'Открыт':'Açyk',
  'На рассмотрении':'Gözden geçirilýär',
  'Ожидает информацию':'Maglumat garaşylýar',
  'Решён в пользу покупателя':'Alyjynyň peýdasyna çözüldi',
  'Решён в пользу продавца':'Satyjynyň peýdasyna çözüldi',
  'Закрыт':'Ýapyldy',
  'Пользователи и статистика':'Ulanyjylar we statistika',
  'Количество зарегистрированных пользователей, посетителей на сайте сейчас и за сегодня.':'Hasaba alnan ulanyjylaryň, häzirki wagtda saýtdaky myhmanlaryň we şu günki girenleriň sany.',
  'Обновить':'Täzele',
  'Всего зарегистрировано':'Jemi hasaba alnan',
  'Сейчас на сайте':'Häzir saýtda',
  'Активны за последние 2 минуты':'Soňky 2 minutda işjeň',
  'Посетили сегодня':'Şu gün girenler',
  'Данные обновляются каждую минуту. Количество пользователей онлайн рассчитывается по активности за последние 2 минуты.':'Maglumatlar her minutda täzelenýär. Onlaýn ulanyjylaryň sany soňky 2 minutdaky işjeňlik boýunça hasaplanýar.',
  'GuArKa ID (GK-000001) или номер +993...':'GuArKa ID (GK-000001) ýa-da +993... belgisi',
  'Найти':'Gözle',
  'Очистить':'Arassala',
  'Последние зарегистрированные':'Soňky hasaba alnanlar',
  'Результаты поиска':'Gözleg netijeleri',
  'Нет пользователей для отображения.':'Görkezmek üçin ulanyjy ýok.',
  'Панель администратора':'Administrator paneli',
  'Обзор площадки, пользователи, товары и заказы':'Saýta syn, ulanyjylar, harytlar we sargytlar',
  'На сайт':'Saýta dolan',
  'Обзор':'Umumy syn',
  'Пользователи':'Ulanyjylar',
  'Модерация':'Moderasiýa',
  'Споры':'Jedeller',
  'Заказы':'Sargytlar',
  'Безопасность':'Howpsuzlyk',
  'Поддержка и обращения':'Goldaw we ýüz tutmalar',
  'Всего пользователей':'Jemi ulanyjylar',
  'Посетители сегодня':'Şu günki myhmanlar',
  'Всего объявлений':'Jemi bildirişler',
  'На модерации':'Barlagda',
  'Опубликовано':'Ýerleşdirildi',
  'Отклонено':'Ret edildi',
  'Всего заказов':'Jemi sargytlar',
  'Завершённые заказы':'Tamamlanan sargytlar',
  'Открытые споры':'Açyk jedeller',
  'Отзывы покупателей':'Alyjylaryň teswirleri',
  'Сумма завершённых заказов':'Tamamlanan sargytlaryň jemi',
  'Объём заказов, не прибыль GuArKa':'Sargytlaryň möçberi, GuArKa-nyň girdejisi däl',
  'Статистика обновляется автоматически каждую минуту.':'Statistika her minutda awtomatiki täzelenýär.',
  'Ожидают решения администратора':'Administratoryň kararyna garaşýar',
  'Активные объявления':'Işjeň bildirişler',
  'Объявления, не прошедшие проверку':'Barlagdan geçmedik bildirişler',
  'новых':'täze',
  ' ждут подтверждения':' tassyklamaga garaşýar',
  'Успешно закрытые сделки':'Üstünlikli tamamlanan geleşikler',
  'Заказы со статусом спора':'Jedel ýagdaýyndaky sargytlar',
  'Поиск игр и товаров':'Oýunlary we harytlary gözle',
  'Войти':'Giriş',
  'Регистрация':'Agza bol',
  'Стать продавцом':'Satyjy bol',
  'Выйти':'Çykmak',
  'Покупайте и продавайте':'Satyn alyň we satyň',
  'Товары продавцов':'Satyjylaryň harytlary',
  'Новые объявления на GuArKa':'GuArKa-da täze bildirişler',
  'Пример карточки объявления':'Bildiriş kartasynyň mysaly',
  'Цена устанавливается продавцом':'Bahany satyjy kesgitleýär',
  'Не является реальным предложением':'Hakyky teklip däl',
  'Показать все':'Ählisini görkez',
  'Закрыть':'Ýap',
  'Купить':'Satyn almak',
  'Посмотреть профиль':'Profili görmek',
  'Создать обращение':'Ýüz tutma döret',
  'Новое обращение':'Täze ýüz tutma',
  'Мои обращения':'Meniň ýüz tutmalarym',
  'Входящие обращения':'Gelýän ýüz tutmalar',
  'Оператор':'Operator',
  'Рабочее место оператора':'Operatoryň iş ýeri',
  'Выберите обращение слева и ответьте покупателю или продавцу.':'Çep tarapdan ýüz tutmany saýlaň we alyja ýa-da satyja jogap beriň.',
  'Запросы на восстановление пароля':'Paroly dikeltmek üçin ýüz tutmalar',
  'Забытый пароль':'Unudylan parol',
  'Восстановление пароля':'Paroly dikeltmek',
  'Панель оператора':'Operator paneli',
  'Служба поддержки принимает обращения круглосуточно. Напишите свой вопрос здесь.':'Goldaw gullugy ýüz tutmalary gije-gündiz kabul edýär. Soragyňyzy şu ýerde ýazyň.',
  'Меню':'Menýu',
  'Профиль':'Profil',
  'Главная':'Baş sahypa',
  'Поддержка':'Goldaw',
  'Баланс':'Balans',
  'Мои заказы':'Meniň sargytlarym',
  'История операций':'Amallaryň taryhy',
  'Пополнить баланс':'Balansy doldur',
  'Скопировать':'Göçür',
  'Копировать':'Göçür',
  'Номер телефона':'Telefon belgisi',
  'Пароль':'Parol',
  'Повторите пароль':'Paroly gaýtalaň',
  'Забыли пароль?':'Paroly unutdyňyzmy?',
  'Создать аккаунт':'Hasap döret',
  'Уже есть аккаунт?':'Hasabyňyz barmy?',
  'Нет аккаунта?':'Hasabyňyz ýokmy?',
  'Сохранить':'Ýatda sakla',
  'Отмена':'Ýatyr',
  'Подтвердить':'Tassykla',
  'Отправить':'Iber',
  'Сумма':'Mukdar',
  'Дата':'Sene',
  'Статус':'Ýagdaý',
  'Описание':'Düşündiriş',
  'Цена':'Baha',
  'Количество':'Mukdar',
  'Категория':'Kategoriýa',
  'Название':'Ady',
  'Фото':'Surat',
  'Добавить':'Goş',
  'Удалить':'Poz',
  'Редактировать':'Üýtget',
  'Ошибка':'Ýalňyşlyk',
  'Успешно':'Üstünlikli',
  'Не найдено':'Tapylmady',
  'Попробовать снова':'Täzeden synanyş',
  "Для продавцов": "Satyjylar üçin",
  "Продавайте цифровые товары на GuArKa": "Sanly harytlaryňyzy GuArKa-da satyň",
  "Размещайте игровые аккаунты, цифровые подарки и другие разрешённые цифровые товары. Управляйте заказами и общением с покупателями в одном месте.": "Oýun hasaplaryny, sanly sowgatlary we beýleki rugsat edilen sanly harytlary ýerleşdiriň. Sargytlary we alyjylar bilen aragatnaşygy bir ýerde dolandyryň.",
  "Начать продавать": "Satyjy bolmagy başla",
  "Вопросы и ответы": "Sorag-jogap",
  "Простой старт": "Çalt başlangyç",
  "Войдите в аккаунт и разместите первый цифровой товар.": "Hasaba giriň we ilkinji sanly harydyňyzy ýerleşdiriň.",
  "Управление заказами": "Sargytlaryň dolandyrylyşy",
  "Следите за статусами заказов и перепиской с покупателем в одном месте.": "Sargytlaryň ýagdaýyny we alyjy bilen ýazışmalary bir ýerde görüň.",
  "Репутация и отзывы": "Abraý we teswirler",
  "Обеспечивайте качественный сервис и завоёвывайте доверие покупателей.": "Hil hyzmaty görkeziň we müşderileriň ynamyny gazanyň.",
  "Поддержка GuArKa": "GuArKa goldawy",
  "При вопросе или споре обратитесь в службу поддержки.": "Sorag ýa-da jedel ýüze çyksa, goldaw toparyna ýüz tutuň.",
  "3 простых шага": "3 sany ýönekeý ädim",
  "Как начать продавать?": "Satyşa nädip başlamaly?",
  "Войдите в аккаунт": "Hasaba giriň",
  "Войдите в аккаунт GuArKa или создайте новый.": "GuArKa hasabyňyza giriň ýa-da täze hasap dörediň.",
  "Разместите товар": "Harydy ýerleşdiriň",
  "Выберите категорию, добавьте изображение, описание и цену.": "Dogry kategoriýany saýlaň, surat, düşündiriş we bahany goşuň.",
  "Выполняйте заказы": "Sargytlary ýerine ýetiriň",
  "После проверки объявления отвечайте на заказы покупателей.": "Bildiriş barlagdan geçenden soň alyjylaryň sargytlaryna jogap beriň.",
  "ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ": "KÖP SORALÝAN SORAGLAR",
  "Вопросы и ответы для продавцов": "Satyjylar üçin sorag-jogap",
  "Нужна ли проверка для размещения товара?": "Haryt ýerleşdirmek üçin tassyklama gerekmi?",
  "Сначала войдите в аккаунт GuArKa. Размещённые объявления могут проходить модерацию на соответствие правилам. При необходимости администрация может запросить дополнительные сведения.": "Ilki GuArKa hasabyňyza giriň. Ýerleşdirilen bildirişler düzgünlere laýyklygy boýunça moderasiýa barlagyndan geçirilip bilner. Zerur bolan ýagdaýynda administrasiýa goşmaça maglumat sorap biler.",
  "Как начать продавать через GuArKa?": "Satyjy hökmünde nädip başlamaly?",
  "После входа откройте раздел «Стать продавцом». Укажите название товара, категорию, цену, изображение и полное описание. Проверьте данные и отправьте объявление.": "Hasaba gireniňizden soň «Satyjy bol» bölümine geçiň. Harydyň adyny, kategoriýasyny, bahasyny, suratyny we doly düşündirişini giriziň. Maglumatlary barlap, bildirişi iberiň.",
  "Какие товары можно размещать?": "Haýsy harytlary ýerleşdirip bolýar?",
  "Размещайте только цифровые товары, которые вы имеете право продавать. Украденные или взломанные аккаунты, вредоносные файлы, мошеннические предложения и запрещённые товары не допускаются.": "Diňe özüňiziň kanuny esasda satmaga hukugyňyz bolan sanly harytlary ýerleşdiriň. Ogurlanan ýa-da döwülen hasaplar, zyýanly faýllar, galp teklipler we gadagan edilen önümler kabul edilmeýär.",
  "Как покупатели пополняют баланс?": "Alyjylar balansyny nädip doldurýar?",
  "Пользователь отправляет обращение в поддержку из личного кабинета. Оператор сообщает доступный способ перевода, проверяет поступление денег и после подтверждения вручную пополняет баланс. Все заявки обрабатываются централизованно оператором.": "Ulanyjy şahsy kabinetinden goldawa ýüz tutma iberýär. Operator elýeterli pul geçiriş usulyny düşündirýär, tölegiň gelip gowşandygyny barlaýar we tassyklanandan soň balansy el bilen doldurýar. Ähli ýüz tutmalar merkezi operator tarapyndan işlenilýär.",
  "Какую комиссию берёт GuArKa?": "GuArKa-nyň komissiýasy näçe?",
  "Точные условия комиссии зависят от правил, применимых к операции. Неподтверждённый процент не обещается. Перед продажей проверьте условия в аккаунте или уточните их у оператора.": "Komissiýanyň anyk şertleri amal üçin ulanylýan düzgünlere baglydyr. Tassyklanmadyk göterim wada berilmeýär. Satuw başlamazdan öň öz hasabyňyzda görkezilen şertleri barlaň ýa-da operatordan anyklaň.",
  "Где отображаются деньги от продаж?": "Satuwdan gelen serişdeler nirede görkezilýär?",
  "После завершения операции по заказу соответствующая информация отображается в личном кабинете и истории операций. Автоматический банковский вывод на внешний счёт не обещается; доступный порядок уточняйте у оператора.": "Sargyt boýunça amal tamamlanandan soň, degişli maglumatlar şahsy kabinetiňizde we amallar taryhynda görkezilýär. Daşarky hasaba pul çykarmak awtomatiki bank tölegi hökmünde wada berilmeýär; elýeterli tertibi operator bilen anyklaň.",
  "Что делать при споре с покупателем?": "Alyjy bilen düşünişmezlik ýüze çyksa näme etmeli?",
  "Сохраняйте всю информацию по заказу в GuArKa и обратитесь в поддержку. Оператор изучит переписку и доказательства и поможет разрешить спор.": "Sargyt bilen bagly ähli maglumatlary GuArKa-da saklaň we goldaw bölümine ýüz tutuň. Operator ýazışmalary we subutnamalary gözden geçirip, jedeliň çözülmegine kömek eder.",
  "ПРАВИЛА": "DÜZGÜNLER",
  "Ответственность продавца": "Satyjynyň jogapkärçiligi",
  "Размещайте товар в правильной категории и указывайте полное описание.": "Harydy dogry kategoriýada ýerleşdiriň we beýanyny doly ýazyň.",
  "Не скрывайте цену, регион, срок действия и условия передачи товара.": "Bahany, sebitini, möhletini we eltip beriş şertlerini gizlemäň.",
  "Вежливо отвечайте покупателям и выполняйте заказы своевременно.": "Alyjylara sypaýy jogap beriň we sargytlary wagtynda ýerine ýetiriň.",
  "Не используйте личные данные и аккаунты других людей без разрешения.": "Başga adamlaryň şahsy maglumatlaryny ýa-da hasaplaryny rugsatsyz ulanmaň.",
  "Сохраняйте переписку и доказательства по заказу в GuArKa.": "Sargyt boýunça gepleşikleri we subutnamalary GuArKa-da saklaň.",
  "ЗАПРЕЩЕНО": "GADAGAN EDILÝÄR",
  "Запрещённые товары": "Ýerleşdirmek bolmaýan harytlar",
  "Украденные, взломанные или полученные без разрешения аккаунты.": "Ogurlanan, döwülen ýa-da rugsatsyz ele geçirilen hasaplar.",
  "Поддельные услуги, мошеннические предложения и товары с недостоверным описанием.": "Galp hyzmatlar, aldawly teklipler we nädogry suratlandyrylan harytlar.",
  "Вирусы, вредоносное программное обеспечение и данные, полученные без разрешения.": "Wiruslar, zyýanly programma üpjünçiligi we rugsatsyz maglumatlar.",
  "Товары, запрещённые законом или правилами сервиса.": "Kanun ýa-da hyzmat düzgünleri bilen gadagan edilen önümler.",
  "ЗАКАЗЫ И СПОРЫ": "SARGYTLAR WE JEDELLER",
  "Возвраты и споры": "Gaýtarymlar we jedeller",
  "Если товар не передан или существенно не соответствует описанию, покупатель может обратиться в поддержку.": "Haryt berilmese ýa-da beýana düýpli laýyk gelmese, alyjy goldawa ýüz tutup biler.",
  "Для решения вопроса изучаются данные заказа, переписка и соответствующие доказательства.": "Meseläni çözmek üçin sargyt maglumatlary, ýazışmalar we degişli subutnamalar öwrenilýär.",
  "Решение о полном или частичном возврате оператор принимает после рассмотрения ситуации.": "Gaýtarym ýa-da bölekleýin gaýtarym boýunça çözgüdi ýagdaýy öwrenenden soň operator kabul edýär.",
  "Платформа не может подтвердить внутреннюю операцию по платежам, проведённым вне GuArKa.": "GuArKa-dan daşarda geçirilen tölegler boýunça platforma içerki amaly tassyklaýp bilmeýär.",
  "Начните продавать на GuArKa": "GuArKa-da satyşa başlaň",
  "Разместите первое объявление и предложите покупателям свои цифровые товары.": "Ilkinji bildirişiňizi ýerleşdiriň we sanly harytlaryňyzy alyjylara hödürläň.",
  "Разместить товар": "Haryt ýerleşdirmek",
  "Возвраты": "Gaýtarymlar",
  "Правила": "Düzgünler",
  "GUARKA · Для продавцов": "GUARKA · Satyjylar üçin",
  "GUARKA · Официальный Telegram": "GUARKA · Resmi Telegram",
  "Правила продавца": "Satyjy düzgünleri",
  "Контакты": "Habarlaşmak",
  "Общие правила": "Umumy düzgünler",
  "GuArKa — информация для продавцов": "GUARKA · SATYJYLAR ÜÇIN",
  "Часто задаваемые вопросы": "KÖP SORALÝAN SORAGLAR",
  "Вопросы о размещении товаров, модерации, комиссии, балансе и заказах.": "Haryt ýerleşdirmek, moderasiýa, komissiýa, balans we sargytlar barada möhüm maglumatlar.",
  "Правила размещения товаров": "Bildirişleri dogry ýerleşdirmek, müşderilere hyzmat etmek we gadagan edilen harytlar barada düzgünler.",
  "Узнайте, как обратиться по проблеме с товаром и как рассматриваются споры.": "Haryt bilen bagly mesele ýüze çykanda nähili ýüz tutmalydygyny we jedeliň nähili çözülýändigini öwreniň.",
  "Ваши предложения, пожелания и вопросы — напишите нам через официальный Telegram или администратору.": "Teklipleriňiz, arzuw-islegleriňiz we soraglaryňyz üçin resmi Telegram kanaly ýa-da administrator bilen habarlaşyň.",
  "Платформы и правила GuArKa": "Platformada hasap ulanmak, haryt ýerleşdirmek, sargytlary ýerine ýetirmek we howpsuz söwda etmek boýunça umumy düzgünler.",
  "Начать продажу": "Satyjylara",
  "Управляйте заказами и общайтесь с покупателями через чат GuArKa.": "Öz harydyňyzy ýerleşdiriň, sargytlary şahsy kabinetiňizde dolandyryň we alyjylar bilen GuArKa-nyň içindäki çat arkaly habarlaşyň.",
  "Войдите в аккаунт или создайте новый аккаунт GuArKa.": "GuArKa hasabyňyza giriň ýa-da täze hasap dörediň.",
  "Выберите правильную категорию, добавьте изображение, описание и цену.": "Dogry kategoriýany saýlaň, surat, düşündiriş we bahany goşuň.",
  "Информация для продавцов": "Satyjylar üçin maglumat",
  "Игровые и цифровые товары — новым покупателям": "Oýun we sanly harytlaryňyzy täze alyjylara hödürläň",
  "Войдите в аккаунт, разместите товар и управляйте заказами в личном кабинете.": "Öz harydyňyzy ýerleşdiriň, sargytlary şahsy kabinetiňizde dolandyryň we alyjylar bilen GuArKa-nyň içindäki çat arkaly habarlaşyň.",
  "Преимущества GuArKa": "GuArKa-nyň artykmaçlyklary",
  "Начните с трёх простых шагов": "3 sany ýönekeý ädim",
  "Создайте аккаунт GuArKa или войдите в существующий.": "GuArKa hasabyňyza giriň ýa-da täze hasap dörediň.",
  "Добавьте изображение, описание, категорию и цену.": "Dogry kategoriýany saýlaň, surat, düşündiriş we bahany goşuň.",
  "Отвечайте покупателям и выполняйте принятые заказы.": "Bildiriş barlagdan geçenden soň alyjylaryň sargytlaryna jogap beriň.",
  "Откройте правила продавца": "Satyjy düzgünlerini açyň",
  "Объявления, ответственность и запрещённые товары": "Bildiriş, jogapkärçilik we gadagan edilen harytlar",
  "Подробнее": "Giňişleýin",
  "Читайте ответы": "Jogaplary oka",
  "Как действовать при проблеме": "Mesele ýüze çykanda nähili hereket etmeli",
  "Перейти к ответам": "Jogaplara geç",
  "После завершения операции по заказу соответствующая информация отображается в личном кабинете и истории операций. Порядок вывода средств уточняйте у оператора.": "Sargyt boýunça amal tamamlanandan soň, degişli maglumatlar şahsy kabinetiňizde we amallar taryhynda görkezilýär. Pul çykarmagyň elýeterli tertibini operator bilen anyklaň.",
  "ОБЩИЕ ПРАВИЛА": "UMUMY DÜZGÜNLER",
  "Требования к объявлениям": "Harydyň beýany",
  "Правильно размещайте товар": "Harydy dogry ýerleşdiriň",
  "Указывайте точную цену, регион, срок действия и условия передачи товара.": "Bahany, sebitini we harydy bermegiň şertlerini anyk görkeziň.",
  "Не скрывайте важные ограничения или условия товара.": "Harydyň möhüm çäklendirmelerini ýa-da şertlerini gizlemäň.",
  "Не копируйте без разрешения изображения и описания других продавцов.": "Başga satyjylaryň suratlaryny ýa-da beýanyny rugsatsyz göçürmäň.",
  "Изображение, название и описание": "Surat, ady we maglumat",
  "Предоставляйте достоверную информацию": "Dogruçyl maglumat beriň",
  "Изображение должно соответствовать товару и быть понятным.": "Surat hakyky haryda degişli we düşnükli bolmaly.",
  "Название должно быть коротким, точным и соответствовать товару.": "Ady gysga, anyk we harydyň mazmunyna laýyk bolmaly.",
  "Опишите, что именно получает покупатель и как передаётся товар.": "Düşündirişde näme berilýändigini we eltip bermegiň nähili geçýändigini ýazyň.",
  "Не используйте ложную или вводящую в заблуждение информацию.": "Ýalňyş ýa-da alyjyny azaşdyrýan maglumatlary ulanmaň.",
  "Запрещено": "GADAGAN EDILÝÄR",
  "Культура торговли": "SÖWDA MEDENIÝETI",
  "Передавайте товар только на условиях, указанных в заказе.": "Harydy diňe sargytda görkezilen şertlerde beriň.",
  "Не используйте личные данные других людей без разрешения.": "Başga adamlaryň şahsy maglumatlaryny rugsatsyz ulanmaň.",
  "ПОЛНЫЙ ВОЗВРАТ": "DOLY GAÝTARYM",
  "Когда рассматривается полный возврат?": "Haçan doly gaýtarym seredilýär?",
  "Товар не был передан покупателю.": "Haryt alyja berilmedik bolsa.",
  "Товар существенно не соответствует описанию.": "Haryt beýana düýpli laýyk gelmeýän bolsa.",
  "Выявлена другая подтверждённая проблема по заказу.": "Sargyt boýunça başga tassyklanan mesele ýüze çyksa.",
  "ЧАСТИЧНЫЙ ВОЗВРАТ": "BÖLEKLEÝIN GAÝTARYM",
  "Когда возможен частичный возврат?": "Haçan bölekleýin gaýtarym mümkin?",
  "Если проблему можно решить частично.": "Meseläni bölekleýin çözmek mümkin bolsa.",
  "Если покупатель и продавец согласовали решение.": "Alyjy we satyjy çözgüt barada ylalaşsa.",
  "После проверки ситуации и доказательств оператором.": "Operator ýagdaýy we subutnamalary gözden geçirenden soň.",
  "Как подать обращение?": "Nädip ýüz tutmaly?",
  "Порядок рассмотрения спора": "Jedeli çözmegiň tertibi",
  "Откройте обращение в поддержку на странице заказа.": "Sargydyň sahypasynda goldaw bölümine ýüz tutuň.",
  "Укажите номер заказа, переписку и нужные доказательства.": "Sargyt belgilerini, ýazışmalary we degişli subutnamalary görkeziň.",
  "Оператор изучит информацию и примет решение по ситуации.": "Operator maglumatlary gözden geçirip, ýagdaý boýunça çözgüt kabul eder.",
  "Решение о возврате принимается после изучения обстоятельств. Платформа не может подтвердить платежи, проведённые вне GuArKa.": "Gaýtarym baradaky karar ähli ýagdaýlar öwrenilenden soň kabul edilýär. GuArKa-dan daşarda geçirilen tölegleri platformanyň içerki amaly hökmünde tassyklap bolmaýar.",
  "Общие правила использования": "GuArKa platformasynyň düzgünleri",
  "Об использовании аккаунта, размещении товаров, выполнении заказов и безопасной торговле.": "Platformada hasap ulanmak, haryt ýerleşdirmek, sargytlary ýerine ýetirmek we howpsuz söwda etmek boýunça umumy düzgünler.",
  "Храните данные аккаунта в безопасности и не передавайте их другим людям.": "Hasap maglumatlaryňyzy dogry saklaň we başga adamlara bermäň.",
  "Используйте платформу для законной и честной торговли.": "Platformany kanuny we dogruçyl söwda üçin ulanyň.",
  "Уважайте других пользователей.": "Beýleki ulanyjylara hormat goýuň.",
  "Проверяйте заказы и платёжную информацию внутри GuArKa.": "Sargytlary we töleg maglumatlaryny GuArKa-nyň içinde barlaň.",
  "Сначала свяжитесь с официальным оператором для пополнения баланса.": "Balans doldurmak üçin ilki bilen resmi operator bilen habarlaşyň.",
  "Не отправляйте деньги до согласования платежа и сохраняйте подтверждение.": "Töleg tassyklanýança pul ibermäň we subutnamany saklaň.",
  "Мошенничество, фиктивные заказы и уклонение от оплаты.": "Aldaw, galp sargytlar we tölegden gaçmak.",
  "Размещение украденных или незаконно полученных товаров.": "Ogurlanan ýa-da rugsatsyz alnan harytlary ýerleşdirmek.",
  "Несанкционированное использование персональных данных других людей.": "Başga adamlaryň şahsy maglumatlaryny rugsatsyz ulanmak.",
  "Поддержка и споры": "Goldaw we jedeller",
  "Если по заказу возникла проблема, обратитесь в службу поддержки. Оператор рассмотрит ситуацию и доказательства.": "Sargyt boýunça mesele ýüze çyksa, goldaw merkezine ýüz tutuň. Operator ýagdaýy we subutnamalary öwrenip, çözgüt kabul eder.",
  "КОНТАКТЫ": "HABARLAŞYK",
  "ОФИЦИАЛЬНЫЙ TELEGRAM-КАНАЛ": "RESMI TELEGRAM KANALY",
  "Новости GuArKa": "GuArKa täzelikleri",
  "Официальные объявления, новости и важная информация.": "Resmi bildirişler, täzelikler we möhüm habarlar.",
  "Открыть Telegram-канал": "Telegram kanalyny aç",
  "АДМИНИСТРАТОР": "ADMINISTRATOR",
  "Связаться с нами": "Biz bilen habarlaşyň",
  "Пишите по вопросам, предложениям, пожеланиям и сотрудничеству.": "Soraglar, teklipler, arzuw-islegler we hyzmatdaşlyk boýunça ýazyň.",
  "Написать администратору": "Administratora ýaz",
  "Назад на главную": "Baş sahypa dolan",
  "Информационные страницы": "Maglumat sahypalary",
  "Sellers": "Satyjylar",
  "@guarka_tm": "@guarka_tm",
  "@guarka_admin": "@guarka_admin",
  "ЦИФРОВОЙ МАРКЕТПЛЕЙС": "GUARKA · SANLY BAZAR",
  "Вопросы и ответы о продажах": "Haryt ýerleşdirmek, moderasiýa, komissiýa, balans we sargytlar barada möhüm maglumatlar.",
  "Правила для продавцов": "Satyjylar üçin düzgünler",
  "Правила платформы GuArKa": "GuArKa platformasynyň düzgünleri",
  "Преимущества цифрового маркетплейса": "GUARKA · SATYJYLAR ÜÇIN",
  "Вопросы продавцов": "GUARKA · KÖP SORALÝAN SORAGLAR",
  "Заказы и возвраты": "GUARKA · SARGYTLAR",
  "Контакты GuArKa": "GUARKA · HABARLAŞYK",
  "Правила пользователей": "GUARKA · ULANYJY DÜZGÜNLERI",
  "3 ПРОСТЫХ ШАГА": "3 SANY ÝÖNEKEÝ ÄDIM",
  "Подробнее →": "Giňişleýin →",
  "Модерация, комиссия, баланс и заказы": "Moderasiýa, komissiýa, balans we sargytlar",
  "Читать ответы →": "Jogaplary oka →",
  "Читать правила →": "Düzgünleri oka →",
  "01 · ОПИСАНИЕ ТОВАРА": "01 · HARYDYŇ BEÝANY",
  "Размещайте товар в правильной категории.": "Harydy dogry kategoriýada ýerleşdiriň.",
  "Точно указывайте, что это за товар, регион и срок действия.": "Harydyň nämedigini, sebitini we möhletini anyk görkeziň.",
  "Не скрывайте цену и условия передачи товара.": "Bahany we berliş şertlerini gizlemäň.",
  "02 · ФОТО, НАЗВАНИЕ И ИНФОРМАЦИЯ": "02 · SURAT, ADY WE MAGLUMAT",
  "03 · ЗАПРЕЩЕНО": "03 · GADAGAN EDILÝÄR",
  "04 · КУЛЬТУРА ТОРГОВЛИ": "04 · SÖWDA MEDENIÝETI",
  "Если товар не был передан покупателю.": "Haryt alyja berilmedik bolsa.",
  "КАК ОБРАТИТЬСЯ В ПОДДЕРЖКУ?": "NÄDIP ÝÜZ TUTMALY?",
  "Безопасная торговля": "Howpsuz söwda",
  "Запрещённые действия": "Gadagan edilen hereketler",
  "Открыть Telegram-канал ↗": "Telegram kanalyny aç ↗",
  "Написать администратору ↗": "Administratora ýaz ↗",
  "Важная информация о размещении товаров, модерации, комиссии, балансе и заказах.": "Haryt ýerleşdirmek, moderasiýa, komissiýa, balans we sargytlar barada möhüm maglumatlar.",
  "Правила продавцов": "Satyjy düzgünleri",
  "Вопросы о товарах и продажах": "Harytlar barada sorag-jogap",
  "Ответы на вопросы продавцов": "Satyjylaryň soraglaryna jogaplar",
  "GUARKA · ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ": "GUARKA · KÖP SORALÝAN SORAGLAR",
  "GUARKA · ПРАВИЛА ПРОДАВЦОВ": "GUARKA · SATYJY DÜZGÜNLERI",
  "GUARKA · ЗАКАЗЫ И ВОЗВРАТЫ": "GUARKA · SARGYTLAR",
  "GUARKA · КОНТАКТЫ": "GUARKA · HABARLAŞYK",
  "GUARKA · ПРАВИЛА ПОЛЬЗОВАТЕЛЕЙ": "GUARKA · ULANYJY DÜZGÜNLERI",

};

const TM_TRANSLATIONS = Object.fromEntries([
  ...Object.entries(RU_TRANSLATIONS).map(([turkmen, russian]) => [russian, turkmen]),
  ...Object.entries(TM_EXTRA_TRANSLATIONS),
]);

const RU_ALL_TRANSLATIONS = {
  ...RU_TRANSLATIONS,
  ...Object.fromEntries(Object.entries(TM_EXTRA_TRANSLATIONS).map(([russian, turkmen]) => [turkmen, russian])),
};

function applyLanguageTranslations(root, language) {
 if (!root) return;
 const dictionary = language === 'ru' ? RU_ALL_TRANSLATIONS : TM_TRANSLATIONS;
 const normalizedDictionary = Object.fromEntries(
   Object.entries(dictionary).map(([source, target]) => [source.replace(/\s+/g, ' ').trim(), target])
 );
 const normalize = (value) => String(value || '').replace(/\s+/g, ' ').trim();
 const translateValue = (value, attr = '') => {
   if (!value) return value;
   const normalized = normalize(value);
   if (normalizedDictionary[normalized]) return normalizedDictionary[normalized];
   {
     let translated = value
     const directionalDictionary = language === 'ru' ? RU_ALL_TRANSLATIONS : TM_TRANSLATIONS
     const prefix = Object.entries(directionalDictionary).find(([source]) => source.endsWith(' ') && translated.startsWith(source))
     if (prefix) translated = prefix[1] + translated.slice(prefix[0].length)
     const suffix = Object.entries(directionalDictionary).find(([source]) => source.startsWith(' ') && translated.endsWith(source))
     if (suffix) translated = translated.slice(0, -suffix[0].length) + suffix[1]
     if (translated !== value) return translated
   }
   if (language === 'ru' && attr === 'aria-label' && normalized.endsWith(' harytlaryny görmek')) {
     return normalized.replace(/ harytlaryny görmek$/, ' — посмотреть товары');
   }
   return value;
 };
 const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
 const nodes = [];
 while (walker.nextNode()) {
   if (!walker.currentNode.parentElement?.closest('[data-no-translate]')) {
     nodes.push(walker.currentNode)
   }
 }
 nodes.forEach((node) => {
   const raw = node.nodeValue;
   const leading = raw.match(/^\s*/)?.[0] || '';
   const trailing = raw.match(/\s*$/)?.[0] || '';
   const core = raw.slice(leading.length, raw.length - trailing.length);
   const translated = translateValue(core);
   if (translated && translated !== core) node.nodeValue = leading + translated + trailing;
 });
 root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach((el) => {
   if (el.closest('[data-no-translate]')) return
   ['placeholder', 'aria-label', 'title'].forEach((attr) => {
     const value = el.getAttribute(attr);
     const translated = translateValue(value, attr);
     if (translated && translated !== value) el.setAttribute(attr, translated);
   });
 });
}

function russianUiError(value, fallback = 'Не удалось выполнить запрос. Попробуйте ещё раз.') {
  const raw = typeof value === 'string'
    ? value
    : value?.message || value?.error_description || value?.details || ''
  const message = String(raw).trim()
  if (!message) return fallback
  const normalized = message.toLowerCase().replace(/\s+/g, ' ')
  const exact = new Map([
    ['failed to send a request to the edge function', 'Не удалось подключиться к серверной функции. Откройте GuArKa по защищённому HTTPS-адресу и повторите запрос.'],
    ['failed to fetch', 'Не удалось связаться с сервером. Проверьте подключение к интернету и повторите запрос.'],
    ['network request failed', 'Не удалось связаться с сервером. Проверьте подключение к интернету и повторите запрос.'],
    ['authentication required.', 'Для выполнения действия необходимо войти в аккаунт.'],
    ['session is not valid. please sign in again.', 'Сессия истекла. Войдите в аккаунт заново.'],
    ['you do not have permission to use this action.', 'У вашего аккаунта нет прав на выполнение этого действия.'],
    ['only an administrator can search users.', 'Искать пользователей может только администратор.'],
    ['only an administrator can view user statistics.', 'Просматривать статистику может только администратор.'],
    ['only an administrator can view user details.', 'Просматривать данные пользователя может только администратор.'],
    ['could not search user id.', 'Не удалось выполнить поиск по GuArKa ID.'],
    ['could not search user profiles.', 'Не удалось выполнить поиск по профилям пользователей.'],
    ['user account was not found.', 'Аккаунт пользователя не найден.'],
    ['could not load user profile.', 'Не удалось загрузить профиль пользователя.'],
    ['could not load user balance.', 'Не удалось загрузить баланс пользователя.'],
    ['could not load balance history.', 'Не удалось загрузить историю операций.'],
    ['only an administrator can top up balances.', 'Пополнять баланс пользователей может только администратор.'],
    ['no user was found with this guarka id.', 'Пользователь с таким GuArKa ID не найден.'],
    ['could not find this guarka id.', 'Не удалось найти этот GuArKa ID.'],
    ['invalid user id.', 'Некорректный идентификатор пользователя.'],
    ['method not allowed.', 'Этот способ запроса не поддерживается.'],
    ['invalid request body.', 'Сервер получил запрос в неверном формате.'],
  ])
  if (exact.has(normalized)) return exact.get(normalized)
  if (/cors|cross-origin|access-control-allow-origin/.test(normalized)) {
    return 'Браузер заблокировал запрос к серверу. Откройте защищённую HTTPS-версию GuArKa и повторите попытку.'
  }
  if (/401|unauthorized|not authorized|authentication/.test(normalized)) {
    return 'Не удалось подтвердить вход. Войдите в аккаунт заново.'
  }
  if (/403|forbidden|permission|administrator/.test(normalized)) {
    return 'Недостаточно прав для выполнения этого действия.'
  }
  if (/timeout|timed out/.test(normalized)) {
    return 'Сервер не ответил вовремя. Повторите попытку.'
  }
  return fallback
}

const GUARKA_TIME_ZONE = 'Asia/Ashgabat'

function getGuArKaLocale() {
  try {
    return window.localStorage.getItem('guarka-language') === 'ru' ? 'ru-RU' : 'tk-TM'
  } catch {
    return 'tk-TM'
  }
}

function formatAshgabatDateTime(value) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(getGuArKaLocale(), {
    timeZone: GUARKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

function formatAshgabatDate(value) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(getGuArKaLocale(), {
    timeZone: GUARKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function formatAshgabatTime(value) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(getGuArKaLocale(), {
    timeZone: GUARKA_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

function translateInitialSupportTopic(topic) {
 if (!topic) return topic;
 return String(topic)
   .replace('Salam! Men haryt satyn almak isleýärin, emma balansym ýeterlik däl.', 'Здравствуйте! Я хочу купить товар, но средств на балансе недостаточно.')
   .replace('Salam! Men balansymy doldurmak isleýärin.', 'Здравствуйте! Я хочу пополнить баланс.')
   .replace('Meniň GuArKa ID:', 'Мой GuArKa ID:')
   .replace('ID-ni anyklap beriň', 'укажите ID')
   .replace('Haýyş, balansy doldurmak boýunça kömek ediň.', 'Пожалуйста, помогите пополнить баланс.');
}


function InformationPage({ page, onStartSelling, routePrefix = '' }) {
  const links = [
    { href: '/sellers', label: 'Satyjylar üçin', key: 'sellers' },
    { href: '/seller-faq', label: 'Sorag-jogap', key: 'seller-faq' },
    { href: '/seller-rules', label: 'Satyjy düzgünleri', key: 'seller-rules' },
    { href: '/refunds', label: 'Gaýtarymlar', key: 'refunds' },
    { href: '/contacts', label: 'Habarlaşmak', key: 'contacts' },
    { href: '/platform-rules', label: 'Umumy düzgünler', key: 'rules' },
  ]
  const pages = {
    sellers: {
      eyebrow: 'GUARKA · SATYJYLAR ÜÇIN',
      title: 'Sanly harytlaryňyzy GuArKa-da satyň',
      description: 'Oýun hasaplaryny, sanly sowgatlary we beýleki rugsat edilen sanly harytlary ýerleşdiriň. Sargytlary we alyjylar bilen aragatnaşygy bir ýerde dolandyryň.',
    },
    'seller-faq': {
      eyebrow: 'GUARKA · KÖP SORALÝAN SORAGLAR',
      title: 'Satyjylar üçin sorag-jogap',
      description: 'Haryt ýerleşdirmek, moderasiýa, komissiýa, balans we sargytlar barada möhüm maglumatlar.',
    },
    'seller-rules': {
      eyebrow: 'GUARKA · SATYJY DÜZGÜNLERI',
      title: 'Satyjylar üçin düzgünler',
      description: 'Bildirişleri dogry ýerleşdirmek, müşderilere hyzmat etmek we gadagan edilen harytlar barada düzgünler.',
    },
    refunds: {
      eyebrow: 'GUARKA · SARGYTLAR',
      title: 'Gaýtarymlar we jedeller',
      description: 'Haryt bilen bagly mesele ýüze çykanda nähili ýüz tutmalydygyny we jedeliň nähili çözülýändigini öwreniň.',
    },
    contacts: {
      eyebrow: 'GUARKA · HABARLAŞYK',
      title: 'Biz bilen habarlaşyň',
      description: 'Teklipleriňiz, arzuw-islegleriňiz we soraglaryňyz üçin resmi Telegram kanaly ýa-da administrator bilen habarlaşyň.',
    },
    rules: {
      eyebrow: 'GUARKA · ULANYJY DÜZGÜNLERI',
      title: 'GuArKa platformasynyň düzgünleri',
      description: 'Platformada hasap ulanmak, haryt ýerleşdirmek, sargytlary ýerine ýetirmek we howpsuz söwda etmek boýunça umumy düzgünler.',
    },
  }
  const current = pages[page] || pages.sellers
  const href = (path) => `${routePrefix}${path}`
  return (
    <div className="info-page-shell">
      <div className="info-breadcrumb">
        <a href={href('/')}>Baş sahypa</a><span aria-hidden="true">›</span><strong>{current.title}</strong>
      </div>
      <header className="info-page-heading">
        <span className="info-page-eyebrow">{current.eyebrow}</span>
        <h1>{current.title}</h1>
        <p>{current.description}</p>
      </header>

      <nav className="info-page-nav" aria-label="Maglumat sahypalary">
        {links.map((item) => (
          <a key={item.key} href={href(item.href)} className={page === item.key ? 'active' : ''}>{item.label}</a>
        ))}
      </nav>

      {page === 'sellers' && (
        <>
          <section className="info-seller-hero">
            <div className="info-seller-hero-copy">
              <span className="info-mini-label">GUARKA · SANLY BAZAR</span>
              <h2>Oýun we sanly harytlaryňyzy täze alyjylara hödürläň</h2>
              <p>Öz harydyňyzy ýerleşdiriň, sargytlary şahsy kabinetiňizde dolandyryň we alyjylar bilen GuArKa-nyň içindäki çat arkaly habarlaşyň.</p>
              <button type="button" className="primary-button" onClick={onStartSelling}>Haryt ýerleşdirmek <span aria-hidden="true">→</span></button>
            </div>
            <div className="info-seller-hero-art" aria-hidden="true">
              <span className="info-orbit info-orbit-a" />
              <span className="info-orbit info-orbit-b" />
              <div className="info-seller-hero-icon">🛍️</div>
              <span className="info-float info-float-a">🎮</span>
              <span className="info-float info-float-b">⚡</span>
              <span className="info-float info-float-c">💎</span>
            </div>
          </section>

          <section className="info-benefit-grid" aria-label="GuArKa artykmaçlyklary">
            <article><span>🚀</span><h2>Çalt başlangyç</h2><p>Hasaba giriň we ilkinji sanly harydyňyzy ýerleşdiriň.</p></article>
            <article><span>📦</span><h2>Sargytlaryň dolandyrylyşy</h2><p>Sargytlaryň ýagdaýyny we alyjy bilen ýazışmalary bir ýerde görüň.</p></article>
            <article><span>⭐</span><h2>Abraý we teswirler</h2><p>Hil hyzmaty görkeziň we müşderileriň ynamyny gazanyň.</p></article>
            <article><span>🎧</span><h2>GuArKa goldawy</h2><p>Sorag ýa-da jedel ýüze çyksa, goldaw toparyna ýüz tutuň.</p></article>
          </section>

          <section className="info-section-block">
            <div className="info-section-title"><span>3 SANY ÝÖNEKEÝ ÄDIM</span><h2>Satyşa nädip başlamaly?</h2></div>
            <div className="info-step-grid">
              <article><b>01</b><h3>Hasaba giriň</h3><p>GuArKa hasabyňyza giriň ýa-da täze hasap dörediň.</p></article>
              <article><b>02</b><h3>Harydy ýerleşdiriň</h3><p>Dogry kategoriýany saýlaň, surat, düşündiriş we bahany goşuň.</p></article>
              <article><b>03</b><h3>Sargytlary ýerine ýetiriň</h3><p>Bildiriş barlagdan geçenden soň alyjylaryň sargytlaryna jogap beriň.</p></article>
            </div>
          </section>

          <section className="info-link-grid">
            <a href={href('/seller-rules')}><span>📋</span><strong>Satyjy düzgünleri</strong><small>Bildiriş, jogapkärçilik we gadagan edilen harytlar</small><b>Giňişleýin →</b></a>
            <a href={href('/seller-faq')}><span>❔</span><strong>Sorag-jogap</strong><small>Moderasiýa, komissiýa, balans we sargytlar</small><b>Jogaplary oka →</b></a>
            <a href={href('/refunds')}><span>↩️</span><strong>Gaýtarymlar we jedeller</strong><small>Mesele ýüze çykanda nähili hereket etmeli</small><b>Düzgünleri oka →</b></a>
          </section>
        </>
      )}

      {page === 'seller-faq' && (
        <section className="info-faq-list">
          <details open><summary>Haryt ýerleşdirmek üçin tassyklama gerekmi?</summary><p>Ilki GuArKa hasabyňyza giriň. Ýerleşdirilen bildirişler düzgünlere laýyklygy boýunça moderasiýa barlagyndan geçirilip bilner. Zerur bolan ýagdaýynda administrasiýa goşmaça maglumat sorap biler.</p></details>
          <details><summary>Satyjy hökmünde nädip başlamaly?</summary><p>Hasaba gireniňizden soň «Satyjy bol» bölümine geçiň. Harydyň adyny, kategoriýasyny, bahasyny, suratyny we doly düşündirişini giriziň. Maglumatlary barlap, bildirişi iberiň.</p></details>
          <details><summary>Haýsy harytlary ýerleşdirip bolýar?</summary><p>Diňe özüňiziň kanuny esasda satmaga hukugyňyz bolan sanly harytlary ýerleşdiriň. Ogurlanan ýa-da döwülen hasaplar, zyýanly faýllar, galp teklipler we gadagan edilen önümler kabul edilmeýär.</p></details>
          <details><summary>GuArKa-nyň komissiýasy näçe?</summary><p>Komissiýanyň anyk şertleri amal üçin ulanylýan düzgünlere baglydyr. Tassyklanmadyk göterim wada berilmeýär. Satuw başlamazdan öň öz hasabyňyzda görkezilen şertleri barlaň ýa-da operatordan anyklaň.</p></details>
          <details><summary>Alyjylar balansyny nädip doldurýar?</summary><p>Ulanyjy şahsy kabinetinden goldawa ýüz tutma iberýär. Operator elýeterli pul geçiriş usulyny düşündirýär, tölegiň gelip gowşandygyny barlaýar we tassyklanandan soň balansy el bilen doldurýar. Ähli ýüz tutmalar merkezi operator tarapyndan işlenilýär.</p></details>
          <details><summary>Satuwdan gelen serişdeler nirede görkezilýär?</summary><p>Sargyt boýunça amal tamamlanandan soň, degişli maglumatlar şahsy kabinetiňizde we amallar taryhynda görkezilýär. Pul çykarmagyň elýeterli tertibini operator bilen anyklaň.</p></details>
          <details><summary>Alyjy bilen düşünişmezlik ýüze çyksa näme etmeli?</summary><p>Sargyt bilen bagly ähli maglumatlary GuArKa-da saklaň we goldaw bölümine ýüz tutuň. Operator ýazışmalary we subutnamalary gözden geçirip, jedeliň çözülmegine kömek eder.</p></details>
        </section>
      )}

      {page === 'seller-rules' && (
        <div className="info-rules-grid">
          <section className="info-content-card"><span className="info-card-kicker">01 · HARYDYŇ BEÝANY</span><h2>Harydy dogry ýerleşdiriň</h2><ul><li>Harydy dogry kategoriýada ýerleşdiriň.</li><li>Harydyň nämedigini, sebitini we möhletini anyk görkeziň.</li><li>Bahany we berliş şertlerini gizlemäň.</li><li>Başga satyjylaryň suratlaryny ýa-da beýanyny rugsatsyz göçürmäň.</li></ul></section>
          <section className="info-content-card"><span className="info-card-kicker">02 · SURAT, ADY WE MAGLUMAT</span><h2>Dogruçyl maglumat beriň</h2><ul><li>Surat hakyky haryda degişli we düşnükli bolmaly.</li><li>Ady gysga, anyk we harydyň mazmunyna laýyk bolmaly.</li><li>Düşündirişde näme berilýändigini we eltip bermegiň nähili geçýändigini ýazyň.</li><li>Ýalňyş ýa-da alyjyny azaşdyrýan maglumatlary ulanmaň.</li></ul></section>
          <section className="info-content-card info-warning-card"><span className="info-card-kicker">03 · GADAGAN EDILÝÄR</span><h2>Ýerleşdirmek bolmaýan harytlar</h2><ul><li>Ogurlanan, döwülen ýa-da rugsatsyz ele geçirilen hasaplar.</li><li>Galp hyzmatlar, aldawly teklipler we nädogry suratlandyrylan harytlar.</li><li>Wiruslar, zyýanly programma üpjünçiligi we rugsatsyz maglumatlar.</li><li>Kanun ýa-da hyzmat düzgünleri bilen gadagan edilen önümler.</li></ul></section>
          <section className="info-content-card"><span className="info-card-kicker">04 · SÖWDA MEDENIÝETI</span><h2>Satyjynyň jogapkärçiligi</h2><ul><li>Alyjylara sypaýy jogap beriň we sargytlary wagtynda ýerine ýetiriň.</li><li>Harydy diňe sargytda görkezilen şertlerde beriň.</li><li>Başga adamlaryň şahsy maglumatlaryny rugsatsyz ulanmaň.</li><li>Sargyt boýunça gepleşikleri we subutnamalary GuArKa-da saklaň.</li></ul></section>
        </div>
      )}

      {page === 'refunds' && (
        <div className="info-rules-grid">
          <section className="info-content-card"><span className="info-card-kicker">DOLY GAÝTARYM</span><h2>Haçan doly gaýtarym seredilýär?</h2><ul><li>Haryt alyja berilmedik bolsa.</li><li>Haryt beýana düýpli laýyk gelmeýän bolsa.</li><li>Sargyt boýunça başga tassyklanan mesele ýüze çyksa.</li></ul></section>
          <section className="info-content-card"><span className="info-card-kicker">BÖLEKLEÝIN GAÝTARYM</span><h2>Haçan bölekleýin gaýtarym mümkin?</h2><ul><li>Meseläni bölekleýin çözmek mümkin bolsa.</li><li>Alyjy we satyjy çözgüt barada ylalaşsa.</li><li>Operator ýagdaýy we subutnamalary gözden geçirenden soň.</li></ul></section>
          <section className="info-content-card info-wide-card"><span className="info-card-kicker">NÄDIP ÝÜZ TUTMALY?</span><h2>Jedeli çözmegiň tertibi</h2><ol><li>Sargydyň sahypasynda goldaw bölümine ýüz tutuň.</li><li>Sargyt belgilerini, ýazışmalary we degişli subutnamalary görkeziň.</li><li>Operator maglumatlary gözden geçirip, ýagdaý boýunça çözgüt kabul eder.</li></ol><p className="info-note">Gaýtarym baradaky karar ähli ýagdaýlar öwrenilenden soň kabul edilýär. GuArKa-dan daşarda geçirilen tölegleri platformanyň içerki amaly hökmünde tassyklap bolmaýar.</p></section>
        </div>
      )}

      {page === 'rules' && (
        <div className="info-rules-grid">
          <section className="info-content-card"><h2>Umumy düzgünler</h2><ul><li>Hasap maglumatlaryňyzy dogry saklaň we başga adamlara bermäň.</li><li>Platformany kanuny we dogruçyl söwda üçin ulanyň.</li><li>Beýleki ulanyjylara hormat goýuň.</li></ul></section>
          <section className="info-content-card"><h2>Howpsuz söwda</h2><ul><li>Sargytlary we töleg maglumatlaryny GuArKa-nyň içinde barlaň.</li><li>Balans doldurmak üçin ilki bilen resmi operator bilen habarlaşyň.</li><li>Töleg tassyklanýança pul ibermäň we subutnamany saklaň.</li></ul></section>
          <section className="info-content-card"><h2>Gadagan edilen hereketler</h2><ul><li>Aldaw, galp sargytlar we tölegden gaçmak.</li><li>Ogurlanan ýa-da rugsatsyz alnan harytlary ýerleşdirmek.</li><li>Başga adamlaryň şahsy maglumatlaryny rugsatsyz ulanmak.</li></ul></section>
          <section className="info-content-card"><h2>Goldaw we jedeller</h2><p>Sargyt boýunça mesele ýüze çyksa, goldaw merkezine ýüz tutuň. Operator ýagdaýy we subutnamalary öwrenip, çözgüt kabul eder.</p></section>
        </div>
      )}

      {page === 'contacts' && (
        <section className="info-contact-grid">
          <article><span>✈</span><small>RESMI TELEGRAM KANALY</small><h2>GuArKa täzelikleri</h2><p>Resmi bildirişler, täzelikler we möhüm habarlar.</p><strong>@guarka_tm</strong><a href="https://t.me/guarka_tm" target="_blank" rel="noopener noreferrer">Telegram kanalyny aç ↗</a></article>
          <article><span>🎧</span><small>ADMINISTRATOR</small><h2>Biz bilen habarlaşyň</h2><p>Soraglar, teklipler, arzuw-islegler we hyzmatdaşlyk boýunça ýazyň.</p><strong>@guarka_admin</strong><a href="https://t.me/guarka_admin" target="_blank" rel="noopener noreferrer">Administratora ýaz ↗</a></article>
        </section>
      )}

      <div className="info-page-bottom-links">
        <a href={href('/sellers')}>Satyjylar üçin</a>
        <a href={href('/seller-rules')}>Satyjy düzgünleri</a>
        <a href={href('/seller-faq')}>Sorag-jogap</a>
        <a href={href('/refunds')}>Gaýtarymlar</a>
      </div>
    </div>
  )
}

function App() {
  const [siteLanguage, setSiteLanguage] = useState(() => {
    try {
      return window.localStorage.getItem('guarka-language') === 'ru' ? 'ru' : 'tk'
    } catch {
      return 'tk'
    }
  })
  const chooseSiteLanguage = (nextLanguage) => {
    if (nextLanguage !== 'tk' && nextLanguage !== 'ru') return
    setSiteLanguage(nextLanguage)
    try {
      window.localStorage.setItem('guarka-language', nextLanguage)
    } catch {
      // The language still changes for this session when storage is unavailable.
    }
  }
  const [visitorKey] = useState(() => (
    window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
          const random = Math.random() * 16 | 0
          return (char === 'x' ? random : (random & 3 | 8)).toString(16)
        })
  ))
  const [search, setSearch] = useState('')
  const [visibleProductCount, setVisibleProductCount] = useState(12)
  const productSentinelRef = useRef(null)
  useEffect(() => {
    document.documentElement.lang = siteLanguage === 'tk' ? 'tk' : 'ru'
    if (!isAdminPath) {
      const titles = {
        sellers: siteLanguage === 'ru' ? 'Стать продавцом — GuArKa' : 'Satyjy bol — GuArKa',
        'seller-faq': siteLanguage === 'ru' ? 'Вопросы продавцов — GuArKa' : 'Satyjylar üçin sorag-jogap — GuArKa',
        'seller-rules': siteLanguage === 'ru' ? 'Правила продавцов — GuArKa' : 'Satyjy düzgünleri — GuArKa',
        refunds: siteLanguage === 'ru' ? 'Возвраты и споры — GuArKa' : 'Gaýtarymlar we jedeller — GuArKa',
        contacts: siteLanguage === 'ru' ? 'Контакты — GuArKa' : 'Habarlaşmak — GuArKa',
        rules: siteLanguage === 'ru' ? 'Правила GuArKa' : 'GuArKa düzgünleri',
      }
      document.title = titles[infoPage] || (siteLanguage === 'tk'
        ? 'GuArKa — Oýunlar, harytlar we sanly hyzmatlar'
        : 'GuArKa — маркетплейс цифровых товаров')
    }
    const root = document.getElementById('root')
    const translate = () => applyLanguageTranslations(root, siteLanguage)
    translate()
    const observer = new MutationObserver(translate)
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [siteLanguage])

  const [category, setCategory] = useState('Ählisi')
  const [selected, setSelected] = useState(null)
  const [supportOpen, setSupportOpen] = useState(false)
  const [supportInitialOrder, setSupportInitialOrder] = useState(null)
  const [supportInitialType, setSupportInitialType] = useState('buyer')
  const [supportInitialTopic, setSupportInitialTopic] = useState('')

  // Products are loaded from the shared Supabase database.
  const [sellerProducts, setSellerProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [orders, setOrders] = useState([])
  const [sellerReviews, setSellerReviews] = useState([])
  const [sellerProfile, setSellerProfile] = useState(null)
  const [sellerProfileLoading, setSellerProfileLoading] = useState(false)
  const [sellerProfileError, setSellerProfileError] = useState('')
  const [reviewRatings, setReviewRatings] = useState({})
  const [reviewComments, setReviewComments] = useState({})
  const [reviewSubmitting, setReviewSubmitting] = useState('')
  const [notifications, setNotifications] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [insufficientBalance, setInsufficientBalance] = useState(false)
  const [purchaseLoading, setPurchaseLoading] = useState(false)
  const [purchaseSuccessOpen, setPurchaseSuccessOpen] = useState(false)
  const [purchaseSuccessProduct, setPurchaseSuccessProduct] = useState('')
  const [scrollToMyOrders, setScrollToMyOrders] = useState(false)
  const [activeChatOrder, setActiveChatOrder] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [chatDraft, setChatDraft] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')
  const [orderActionLoading, setOrderActionLoading] = useState('')

  async function openSellerProfile(sellerId) {
    if (!sellerId) return
    setSellerProfile(null)
    setSellerProfileError('')
    setSellerProfileLoading(true)
    setSelected(null)
    setAuthMode('sellerProfile')
    const { data, error } = await supabase.from('profiles')
      .select('id, username, display_name, avatar_url, bio, created_at')
      .eq('id', sellerId)
      .maybeSingle()
    if (error) {
      console.error('GuArKa seller profile load error:', error)
      setSellerProfileError('Не удалось загрузить профиль продавца: ' + russianUiError(error, 'Попробуйте ещё раз.'))
    } else {
      setSellerProfile(data || { id: sellerId, display_name: 'GuArKa satyjysy', username: null, avatar_url: null, bio: '', created_at: null })
    }
    setSellerProfileLoading(false)
  }

  async function openProfileEditor() {
    if (!user?.id) return
    setProfileError('')
    const { data, error } = await supabase.from('profiles')
      .select('id, username, display_name, avatar_url, bio')
      .eq('id', user.id).maybeSingle()
    if (error) { setProfileError('Не удалось загрузить профиль: ' + russianUiError(error, 'Попробуйте ещё раз.')); return }
    setProfileName(data?.display_name || user.name || '')
    setProfileUsername(data?.username || '')
    setProfileBio(data?.bio || '')
    setProfileAvatarUrl(data?.avatar_url || '')
    setAuthMode('editProfile')
  }

  async function uploadProfileAvatar(event) {
    const file = event.target.files?.[0]
    if (!file || !user?.id) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Diňe JPG, PNG ýa-da WEBP suratlaryny ýükläp bolýar.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Suratyň ölçegi 5 MB-dan uly bolmaly däl.')
      event.target.value = ''
      return
    }
    setProfileUploading(true)
    setProfileError('')
    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${user.id}/avatar-${Date.now()}.${extension}`
    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type })
    if (error) {
      setProfileError('Не удалось загрузить фотографию: ' + russianUiError(error, 'Проверьте файл и попробуйте ещё раз.'))
    } else {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setProfileAvatarUrl(data.publicUrl)
    }
    setProfileUploading(false)
    event.target.value = ''
  }

  async function saveProfile(event) {
    event.preventDefault()
    if (!user?.id) return
    const name = profileName.trim()
    const username = profileUsername.trim().replace(/^@/, '')
    const bio = profileBio.trim()
    if (name.length < 2 || name.length > 50) { setProfileError('Adyňyz 2–50 harp aralygynda bolmaly.'); return }
    if (username && !/^[a-zA-Z0-9_]{3,30}$/.test(username)) { setProfileError('Ulanyjy ady 3–30 nyşan bolmaly; diňe latyn harplary, sanlar we _ ulanyň.'); return }
    if (bio.length > 300) { setProfileError('Özüňiz barada ýazgy 300 harpdan geçmeli däl.'); return }
    setProfileSaving(true)
    setProfileError('')
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      display_name: name,
      username: username || null,
      bio,
      avatar_url: profileAvatarUrl || null,
      updated_at: new Date().toISOString(),
    })
    if (error) {
      setProfileError(error.code === '23505' ? 'Это имя пользователя уже занято.' : 'Не удалось сохранить профиль: ' + russianUiError(error, 'Проверьте данные и попробуйте ещё раз.'))
      setProfileSaving(false)
      return
    }
    const { error: authUpdateError } = await supabase.auth.updateUser({ data: { display_name: name } })
    setUser((current) => current ? { ...current, name } : current)
    setProfileSaving(false)
    setAuthMode('account')
    if (authUpdateError) alert('Profil saklandy, ýöne giriş maglumatlaryndaky at täzelenmedi. Täzeden gireniňizde profilden okalar.')
    else alert('Profiliňiz üstünlikli täzelendi!')
  }

  async function loadSellerReviews() {
    const { data, error } = await supabase.from('seller_reviews')
      .select('id, order_id, buyer_id, seller_id, rating, comment, created_at')
      .order('created_at', { ascending: false })
    if (error) { console.error('GuArKa reviews load error:', error); return }
    setSellerReviews(data || [])
  }

  function sellerRatingSummary(sellerId) {
    const rows = sellerReviews.filter((review) => review.seller_id === sellerId)
    if (!rows.length) return null
    return { average: rows.reduce((sum, review) => sum + Number(review.rating), 0) / rows.length, count: rows.length }
  }

  async function submitSellerReview(order) {
    const rating = Number(reviewRatings[order.id] || 5)
    const comment = (reviewComments[order.id] || '').trim()
    if (comment.length < 5) { alert('Teswiri azyndan 5 harp bilen ýazyň.'); return }
    setReviewSubmitting(order.id)
    const { error } = await supabase.from('seller_reviews').insert({
      order_id: order.id, buyer_id: user.id, seller_id: order.seller_id, rating, comment,
    })
    if (error) {
      alert(error.code === '23505' ? 'Вы уже оставили отзыв по этому заказу.' : 'Не удалось отправить отзыв: ' + russianUiError(error, 'Проверьте соединение и попробуйте ещё раз.'))
    } else {
      setReviewComments((current) => ({ ...current, [order.id]: '' }))
      await loadSellerReviews()
      alert('Teswiriňiz üçin sag boluň!')
    }
    setReviewSubmitting('')
  }

  async function loadNotifications() {
    if (!user?.id) { setNotifications([]); return }
    const { data, error } = await supabase.from('notifications')
      .select('id, order_id, type, title, body, created_at, read_at')
      .order('created_at', { ascending: false }).limit(100)
    if (error) { console.error('GuArKa notifications load error:', error); return }
    setNotifications(data || [])
  }

  const unreadTotal = notifications.filter((item) => !item.read_at).length
  const unreadForOrder = (orderId) => notifications.filter((item) => item.order_id === orderId && !item.read_at).length

  async function markOrderNotificationsRead(orderId) {
    const unread = notifications.filter((item) => item.order_id === orderId && !item.read_at)
    if (!unread.length) return
    const ids = unread.map((item) => item.id)
    const readAt = new Date().toISOString()
    const { error } = await supabase.from('notifications').update({ read_at: readAt }).in('id', ids)
    if (!error) setNotifications((current) => current.map((item) => ids.includes(item.id) ? { ...item, read_at: readAt } : item))
  }

  async function loadOrders() {
    if (!user?.id) {
      setOrders([])
      return
    }
    setOrdersLoading(true)
    const { data, error } = await supabase
      .from('orders')
      .select('id, product_id, buyer_id, seller_id, product_name, price, currency, status, created_at, confirmation_deadline')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('GuArKa orders load error:', error)
      setOrderMessage('Не удалось загрузить заказы: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      setOrders([])
    } else {
      setOrders(data || [])
      setOrderMessage('')
    }
    setOrdersLoading(false)
  }

  async function updateOrderStatus(order, nextStatus) {
    const labels = { accepted: 'kabul etmek', rejected: 'ret etmek', awaiting_confirmation: 'ýerine ýetirildi diýip bellemek', completed: 'tassyklamak' }
    if (!window.confirm(`Bu sargydy ${labels[nextStatus]} isleýärsiňizmi?`)) return
    setOrderActionLoading(order.id)
    try {
      // The database guard intentionally allows clients to change only the status.
      // updated_at, completion_requested_at, confirmation_deadline and buyer_confirmed_at
      // are maintained by trusted database triggers.
      const { error } = await supabase.from('orders')
        .update({ status: nextStatus })
        .eq('id', order.id)
      if (error) {
        console.error('GuArKa order status update error:', error)
        alert('Не удалось изменить статус заказа: ' + russianUiError(error, 'Сервер отклонил изменение статуса. Обновите страницу и попробуйте ещё раз.'))
        return
      }

      await Promise.all([loadOrders(), loadMyBalance()])
      if (nextStatus === 'rejected' || nextStatus === 'cancelled') {
        alert('Sargyt ýatyryldy. Alyjynyň puly balansyna awtomatiki gaýtaryldy.')
      } else if (nextStatus === 'completed') {
        alert('Sargyt tassyklandy. Harydyň bahasy satyjynyň balansyna geçirildi.')
      } else if (nextStatus === 'awaiting_confirmation') {
        alert('Hyzmat ýerine ýetirildi. Alyjy tassyklansoň, pul satyjynyň balansyna geçiriler.')
      }
    } catch (requestError) {
      console.error('GuArKa order status request failed:', requestError)
      alert('Не удалось изменить статус заказа: ' + russianUiError(requestError, 'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.'))
    } finally {
      setOrderActionLoading('')
    }
  }

  async function openOrderChat(order) {
    setActiveChatOrder(order)
    await markOrderNotificationsRead(order.id)
    setChatDraft('')
    setChatError('')
    setChatMessages([])
    setChatLoading(true)
    setAuthMode('chat')
    const { data, error } = await supabase.from('order_messages')
      .select('id, order_id, sender_id, body, is_system, created_at')
      .eq('order_id', order.id)
      .order('created_at', { ascending: true })
    if (error) setChatError('Не удалось загрузить сообщения: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
    else setChatMessages(data || [])
    setChatLoading(false)
  }

  async function sendChatMessage(event) {
    event.preventDefault()
    const body = chatDraft.trim()
    if (!body || !activeChatOrder || !user?.id) return
    setChatError('')
    const { data, error } = await supabase.from('order_messages').insert({
      order_id: activeChatOrder.id,
      sender_id: user.id,
      body,
    }).select('id, order_id, sender_id, body, is_system, created_at').single()
    if (error) {
      setChatError('Не удалось отправить сообщение: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      return
    }
    setChatMessages((current) => [...current, data])
    setChatDraft('')
  }

  function mapDbProduct(row) {
    const categoryTypes = {
      Hasaplar: 'Oýun hasaby',
      Walýuta: 'Oýun walýutasy',
      Predmetler: 'Oýun predmeti',
      Sowgatlar: 'Sanly sowgat',
    }
    return {
      id: row.id,
      name: row.name,
      game: row.game,
      category: row.category,
      type: categoryTypes[row.category] || 'Oýun harydy',
      price: Number(row.price),
      description: row.description || '',
      imagePath: row.image_path || '',
      image: row.image_path
        ? supabase.storage.from('product-images').getPublicUrl(row.image_path).data.publicUrl
        : '',
      icon: '🎮',
      sellerId: row.seller_id,
      seller: 'Satyjy',
      status: row.status,
      createdAt: row.created_at,
    }
  }

  async function loadProducts() {
    setProductsLoading(true)
    setProductsError('')
    const { data, error } = await supabase
      .from('products')
      .select('id, seller_id, name, game, category, description, price, image_path, status, created_at')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('GuArKa products load error:', error)
      setProductsError('Не удалось загрузить товары: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      setSellerProducts([])
    } else {
      const rows = data || []
      const sellerIds = [...new Set(rows.map((row) => row.seller_id).filter(Boolean))]
      let profilesById = {}
      if (sellerIds.length) {
        const { data: profiles } = await supabase.from('profiles')
          .select('id, display_name, username, avatar_url')
          .in('id', sellerIds)
        profilesById = Object.fromEntries((profiles || []).map((profile) => [profile.id, profile]))
      }
      setSellerProducts(rows.map((row) => ({
        ...mapDbProduct(row),
        seller: profilesById[row.seller_id]?.display_name || profilesById[row.seller_id]?.username || 'GuArKa satyjysy',
      })))
    }
    setProductsLoading(false)
  }

  const [productName, setProductName] = useState('')
  const [productGame, setProductGame] = useState('Counter-Strike 2')
  const [productCategory, setProductCategory] = useState('Hasaplar')
  const [productPrice, setProductPrice] = useState('')
  const [productDescription, setProductDescription] = useState('')
  const [productImage, setProductImage] = useState('')
  const [selectedImageFile, setSelectedImageFile] = useState(null)
  const [productImagePath, setProductImagePath] = useState('')
  const [imageError, setImageError] = useState('')
  const [editingProductId, setEditingProductId] = useState(null)

  // Supabase session is the source of truth for signed-in users.
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState(null)
  const isGitHubPagesHost = typeof window !== 'undefined'
    && window.location.hostname === 'turkmenbaba11-web.github.io'
  const publicHomePath = isGitHubPagesHost ? '/guarka/' : '/'
  const isAdminPath = typeof window !== 'undefined' && (
    window.location.pathname.replace(/\/+$/, '') === '/moytra1998'
    || (isGitHubPagesHost
      && window.location.pathname.replace(/\/+$/, '') === '/guarka'
      && window.location.hash === '#/moytra1998')
  )
  const appRoutePrefix = isGitHubPagesHost ? '/guarka' : ''
  const rawAppPath = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/'
  const appPath = appRoutePrefix && rawAppPath.startsWith(appRoutePrefix)
    ? rawAppPath.slice(appRoutePrefix.length) || '/'
    : rawAppPath
  const infoPageRoutes = {
    '/sellers': 'sellers',
    '/seller-faq': 'seller-faq',
    '/seller-rules': 'seller-rules',
    '/refunds': 'refunds',
    '/contacts': 'contacts',
    '/platform-rules': 'rules',
  }
  const infoPage = infoPageRoutes[appPath] || null
  const isInfoPage = Boolean(infoPage)
  const navigateToProducts = () => {
    if (isInfoPage) {
      window.location.assign(publicHomePath + '#products')
      return
    }
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }
  const [phone, setPhone] = useState('+993')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [profileName, setProfileName] = useState('')
  const [profileUsername, setProfileUsername] = useState('')
  const [profileBio, setProfileBio] = useState('')
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileUploading, setProfileUploading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [passwordRecoveryOpen, setPasswordRecoveryOpen] = useState(false)
  const [adminPasswordPhone, setAdminPasswordPhone] = useState('')
  const [adminPasswordValue, setAdminPasswordValue] = useState('')
  const [adminPasswordBusy, setAdminPasswordBusy] = useState(false)
  const [adminPasswordNotice, setAdminPasswordNotice] = useState('')
  const [adminPasswordError, setAdminPasswordError] = useState('')
  const [myPublicId, setMyPublicId] = useState('')
  const [myBalance, setMyBalance] = useState(null)
  const [balanceTransactions, setBalanceTransactions] = useState([])
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [balanceError, setBalanceError] = useState('')
  const [adminCreditAmount, setAdminCreditAmount] = useState('')
  const [adminCreditDescription, setAdminCreditDescription] = useState('Запрос на пополнение баланса')
  const [adminCreditBusy, setAdminCreditBusy] = useState(false)
  const [adminCreditError, setAdminCreditError] = useState('')
  const [adminCreditNotice, setAdminCreditNotice] = useState('')
  const [adminMetrics, setAdminMetrics] = useState(null)
  const [adminUsers, setAdminUsers] = useState([])
  const [adminSearch, setAdminSearch] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminUserDetails, setAdminUserDetails] = useState(null)
  const [adminUserDetailsLoading, setAdminUserDetailsLoading] = useState(false)
  const [adminLastUpdated, setAdminLastUpdated] = useState(null)
  const [adminDisputes, setAdminDisputes] = useState([])
  const [adminDisputesLoading, setAdminDisputesLoading] = useState(false)
  const [adminDisputesError, setAdminDisputesError] = useState('')
  const [adminDisputeBusy, setAdminDisputeBusy] = useState('')
  const [adminDisputeNotes, setAdminDisputeNotes] = useState({})
  const [adminDisputeResolutions, setAdminDisputeResolutions] = useState({})

  function openSupport(order = null, requesterType = 'buyer', initialTopic = '') {
    if (!user?.id) { setAuthMode('login'); return }
    setSupportInitialOrder(order)
    setSupportInitialType(requesterType)
    setSupportInitialTopic(translateInitialSupportTopic(initialTopic))
    setSupportOpen(true)
  }

  useEffect(() => {
    if (authMode !== 'account' || !scrollToMyOrders) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('my-orders-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
      setScrollToMyOrders(false)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [authMode, scrollToMyOrders])

  useEffect(() => {
    loadProducts()
    loadSellerReviews()
    if (user?.id) { loadOrders(); loadNotifications() }
    else { setOrders([]); setNotifications([]) }
  }, [user?.id])

  useEffect(() => {
    let active = true
    const sendHeartbeat = async () => {
      if (!active) return
      const { error } = await supabase.functions.invoke('account-support', {
        body: { action: 'track_site_activity', visitorKey },
      })
      if (error) console.warn('GuArKa visit tracking:', error.message)
    }

    sendHeartbeat()
    const heartbeat = window.setInterval(sendHeartbeat, 30000)
    return () => {
      active = false
      window.clearInterval(heartbeat)
    }
  }, [user?.id, visitorKey])

  useEffect(() => {
    if (!user?.id) {
      setMyPublicId('')
      setMyBalance(null)
      setBalanceTransactions([])
      return
    }
    let active = true
    supabase.from('profiles')
      .select('public_id')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active && !error) setMyPublicId(data?.public_id || '')
      })
    loadMyBalance(active)
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return
    const channel = supabase.channel(`user-inbox-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, (payload) => {
        setNotifications((current) => [payload.new, ...current.filter((item) => item.id !== payload.new.id)])
        loadOrders()
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.new?.buyer_id === user.id || payload.new?.seller_id === user.id) {
          loadOrders()
          loadMyBalance()
        }
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id || authMode !== 'account') return
    loadMyBalance()
    const refreshBalance = window.setInterval(() => loadMyBalance(), 30000)
    return () => window.clearInterval(refreshBalance)
  }, [authMode, user?.id])

  useEffect(() => {
    if (authMode !== 'admin' || !user?.isAdmin) return
    const refreshAdminData = () => {
      loadAdminDashboard()
      loadProducts()
      loadOrders()
      loadSellerReviews()
      loadAdminDisputes()
    }
    refreshAdminData()
    const refresh = window.setInterval(refreshAdminData, 60000)
    return () => window.clearInterval(refresh)
  }, [authMode, user?.id])

  useEffect(() => {
    if (!activeChatOrder?.id || authMode !== 'chat') return
    const channel = supabase.channel(`order-chat-${activeChatOrder.id}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'order_messages',
        filter: `order_id=eq.${activeChatOrder.id}`,
      }, (payload) => {
        setChatMessages((current) => current.some((item) => item.id === payload.new.id)
          ? current : [...current, payload.new])
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [activeChatOrder?.id, authMode])

  function mapAuthUser(authUser) {
    if (!authUser) return null
    return {
      id: authUser.id,
      phone: authUser.phone || '',
      name: authUser.user_metadata?.display_name || authUser.phone || 'Ulanyjy',
      isAdmin: authUser.app_metadata?.role === 'admin',
      isSupportOperator: ['admin', 'support_operator'].includes(authUser.app_metadata?.role),
    }
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('GuArKa session error:', error.message)
      if (mounted) {
        setUser(mapAuthUser(data?.session?.user))
        setAuthReady(true)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapAuthUser(session?.user))
      setAuthReady(true)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isAdminPath || !authReady) return

    if (window.location.protocol !== 'https:') {
      setAuthMode('adminInsecureOrigin')
    } else if (user?.isAdmin) {
      setAuthError('')
      setAuthMode('admin')
    } else if (user) {
      setAuthMode('adminAccessDenied')
    } else {
      setAuthError('Войдите в административный аккаунт, чтобы продолжить.')
      setAuthMode('login')
    }
  }, [isAdminPath, authReady, user?.id, user?.isAdmin])

  useEffect(() => {
    if (!isAdminPath) return
    document.title = siteLanguage === 'tk'
      ? 'Ýapyk dolandyryş paneli | GuArKa'
      : 'Закрытая панель управления | GuArKa'
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.appendChild(robots)
    }
    const previousRobots = robots.content
    robots.content = 'noindex, nofollow, noarchive'
    return () => {
      robots.content = previousRobots
    }
  }, [isAdminPath, siteLanguage])

  // Register or sign in with a phone number and password.
  async function handleAuth(event) {
    event.preventDefault()
    setAuthError('')

    const phoneDigits = String(phone || '').replace(/[^0-9]/g, '')
    const localPhone = phoneDigits.startsWith('993') ? phoneDigits.slice(3) : phoneDigits
    const cleanPhone = '+993' + localPhone

    // Turkmenistan mobile prefixes: 61–65 and 70–72, followed by six digits.
    if (!/^(?:61|62|63|64|65|70|71|72)\d{6}$/.test(localPhone)) {
      setAuthError(siteLanguage === 'ru'
        ? 'Введите корректный номер Туркменистана: +993 и 8 цифр. Поддерживаемые серии: 61, 62, 63, 64, 65, 70, 71 и 72.'
        : 'Türkmenistanyň dogry telefon belgisini giriziň: +993 we 8 san. Rugsat berlen kodlar: 61, 62, 63, 64, 65, 70, 71 we 72.')
      return
    }

    if (password.length < 6) {
      setAuthError(siteLanguage === 'ru'
        ? 'Пароль должен содержать не менее 6 символов.'
        : 'Açar söz azyndan 6 belgiden ybarat bolmaly.')
      return
    }

    if (authMode === 'register' && password !== confirmPassword) {
      setAuthError(siteLanguage === 'ru'
        ? 'Пароли не совпадают. Проверьте оба поля.'
        : 'Açar sözler gabat gelenok. Iki meýdany hem barlaň.')
      return
    }

    if (authMode === 'register' && !displayName.trim()) {
      setAuthError('Adyňyzy giriziň.')
      return
    }

    setAuthLoading(true)
    try {
      if (authMode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          phone: cleanPhone,
          password,
          options: { data: { display_name: displayName.trim() } },
        })
        if (error) throw error

        if (!data.session) {
          setAuthError('Hasap döredildi, ýöne Supabase telefon tassyklamasyny talap edýär. Admin sazlamasynda Phone confirmations öçürilendigini barlamaly.')
          return
        }

        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          display_name: displayName.trim(),
        })
        if (profileError) throw profileError

        setUser(mapAuthUser(data.user))
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          phone: cleanPhone,
          password,
        })
        if (error) throw error
        setUser(mapAuthUser(data.user))
      }

      setAuthMode(null)
      setPhone('+993')
      setPassword('')
      setConfirmPassword('')
      setShowPassword(false)
      setShowConfirmPassword(false)
      setDisplayName('')
    } catch (error) {
      console.error('GuArKa auth error:', error)
      setAuthError(russianUiError(error, 'Не удалось войти. Проверьте номер телефона и пароль.'))
    } finally {
      setAuthLoading(false)
    }
  }

  async function loadMyBalance(isActive = true) {
    if (!user?.id) return
    setBalanceLoading(true)
    setBalanceError('')
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: { action: 'get_my_balance' },
    })
    if (!isActive) return
    if (error || data?.error) {
      setBalanceError(russianUiError(data?.error || error, 'Не удалось загрузить баланс. Проверьте соединение и повторите попытку.'))
    } else {
      setMyBalance(Number(data.balance || 0))
      setBalanceTransactions(data.transactions || [])
    }
    setBalanceLoading(false)
  }

  async function submitAdminBalanceCredit(event) {
    event.preventDefault()
    if (!user?.isAdmin || !adminUserDetails?.account?.publicId || adminCreditBusy) return
    setAdminCreditBusy(true)
    setAdminCreditError('')
    setAdminCreditNotice('')
    const requestId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
          const random = Math.random() * 16 | 0
          return (char === 'x' ? random : (random & 3 | 8)).toString(16)
        })
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: {
        action: 'admin_credit_balance',
        publicId: adminUserDetails.account.publicId,
        amount: adminCreditAmount,
        description: adminCreditDescription,
        requestId,
      },
    })
    if (error || data?.error) {
      setAdminCreditError(russianUiError(data?.error || error, 'Не удалось пополнить баланс. Проверьте данные и повторите попытку.'))
    } else {
      setAdminUserDetails((current) => current ? ({
        ...current,
        balance: Number(data.balance || 0),
        balanceCurrency: data.currency || 'TMT',
        balanceTransactions: data.transactions || [],
      }) : current)
      setAdminCreditNotice('Balans üstünlikli dolduryldy. Täze balans: ' + Number(data.balance || 0).toFixed(2) + ' TMT')
      setAdminCreditAmount('')
    }
    setAdminCreditBusy(false)
  }

  async function changeUserPassword(event) {
    event.preventDefault()
    if (!user?.isAdmin || adminPasswordBusy) return
    setAdminPasswordBusy(true)
    setAdminPasswordNotice('')
    setAdminPasswordError('')
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: {
        action: 'change_user_password',
        phone: adminPasswordPhone,
        password: adminPasswordValue,
      },
    })
    if (error || data?.error) {
      setAdminPasswordError(russianUiError(data?.error || error, 'Не удалось изменить пароль. Проверьте данные и повторите попытку.'))
    } else {
      setAdminPasswordNotice('Ulanyjynyň paroly üstünlikli üýtgedildi.')
      setAdminPasswordPhone('')
      setAdminPasswordValue('')
    }
    setAdminPasswordBusy(false)
  }

  async function loadAdminDashboard() {
    if (!user?.isAdmin) return
    setAdminLoading(true)
    setAdminError('')
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: { action: 'admin_dashboard' },
    })
    if (error || data?.error) {
      setAdminError(russianUiError(data?.error || error, 'Не удалось загрузить статистику. Проверьте защищённое соединение и повторите попытку.'))
    } else {
      setAdminMetrics(data.metrics || null)
      setAdminUsers(data.users || [])
      setAdminLastUpdated(new Date())
    }
    setAdminLoading(false)
  }

  function openAdminSection(sectionId) {
    const section = document.getElementById(sectionId)
    if (!section) return
    if (section.tagName === 'DETAILS') section.open = true
    section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function loadAdminDisputes() {
    if (!user?.isAdmin) return
    setAdminDisputesLoading(true)
    setAdminDisputesError('')
    const { data, error } = await supabase.from('order_disputes')
      .select('id, order_id, buyer_id, seller_id, reason, details, status, admin_note, resolution, reviewed_by, created_at, updated_at, resolved_at')
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) {
      console.error('GuArKa admin disputes load error:', error)
      setAdminDisputesError('Не удалось загрузить споры: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      setAdminDisputes([])
    } else {
      setAdminDisputes(data || [])
    }
    setAdminDisputesLoading(false)
  }

  async function updateAdminDispute(dispute, nextStatus) {
    if (!user?.isAdmin || !dispute?.id) return
    const allowedStatuses = ['open', 'under_review', 'awaiting_info', 'resolved_buyer', 'resolved_seller', 'closed']
    if (!allowedStatuses.includes(nextStatus)) return

    const note = (adminDisputeNotes[dispute.id] ?? dispute.admin_note ?? '').trim()
    const resolution = (adminDisputeResolutions[dispute.id] ?? dispute.resolution ?? '').trim()
    if (['resolved_buyer', 'resolved_seller'].includes(nextStatus) && resolution.length < 3) {
      alert('Для завершения спора укажи решение минимум в 3 символах.')
      return
    }

    setAdminDisputeBusy(dispute.id)
    const resolved = ['resolved_buyer', 'resolved_seller', 'closed'].includes(nextStatus)
    const { error } = await supabase.from('order_disputes').update({
      status: nextStatus,
      admin_note: note || null,
      resolution: resolution || null,
      reviewed_by: user.id,
      updated_at: new Date().toISOString(),
      resolved_at: resolved ? new Date().toISOString() : null,
    }).eq('id', dispute.id)

    if (error) {
      console.error('GuArKa admin dispute update error:', error)
      alert('Не удалось обновить спор: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
    } else {
      await loadAdminDisputes()
    }
    setAdminDisputeBusy('')
  }

  async function searchAdminUsers(event) {
    event?.preventDefault?.()
    if (!user?.isAdmin) return
    const searchValue = adminSearch.trim()
    if (!searchValue) {
      setAdminUserDetails(null)
      loadAdminDashboard()
      return
    }
    setAdminLoading(true)
    setAdminError('')
    setAdminUserDetails(null)
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: { action: 'admin_search_users', search: searchValue.toUpperCase().startsWith('GK-') ? searchValue.toUpperCase() : searchValue },
    })
    if (error || data?.error) {
      setAdminError(russianUiError(data?.error || error, 'Не удалось выполнить поиск пользователя. Проверьте GuArKa ID и защищённое соединение.'))
      setAdminUsers([])
    } else {
      setAdminUsers(data.users || [])
      if (!(data.users || []).length) setAdminError('Пользователь с ID или номером телефона ' + searchValue.toUpperCase() + ' не найден.')
    }
    setAdminLoading(false)
  }

  async function openAdminUserDetails(target) {
    if (!user?.isAdmin || !target?.id) return
    setAdminUserDetailsLoading(true)
    setAdminError('')
    setAdminUserDetails(null)
    const { data, error } = await supabase.functions.invoke('account-support', {
      body: { action: 'admin_user_detail', userId: target.id },
    })
    if (error || data?.error) {
      setAdminError(russianUiError(data?.error || error, 'Не удалось загрузить карточку пользователя. Попробуйте ещё раз.'))
    } else {
      setAdminUserDetails(data)
    }
    setAdminUserDetailsLoading(false)
  }

  // Read and validate the selected product image
  function handleImageChange(event) {
    const file = event.target.files?.[0]
    setImageError('')

    if (!file) {
      setProductImage('')
      setSelectedImageFile(null)
      setProductImagePath('')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Diňe surat faýlyny saýlaň.')
      event.target.value = ''
      setProductImage('')
      setSelectedImageFile(null)
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Suratyň ölçegi 5 MB-dan uly bolmaly däl.')
      event.target.value = ''
      setProductImage('')
      setSelectedImageFile(null)
      return
    }

    setSelectedImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setProductImage(String(reader.result))
    reader.onerror = () => setImageError('Suraty okap bolmady. Täzeden synanyşyň.')
    reader.readAsDataURL(file)
  }

  // Create or update a product in the shared Supabase database.
  async function handleAddProduct(event) {
    event.preventDefault()

    if (!user) {
      setAuthMode('login')
      return
    }
    if (!productName.trim() || !productPrice || Number(productPrice) <= 0 || !productDescription.trim()) {
      alert('Ähli meýdanlary dogry dolduryň!')
      return
    }

    setAuthLoading(true)
    try {
      const payload = {
        seller_id: user.id,
        name: productName.trim(),
        game: productGame,
        category: productCategory,
        price: Number(productPrice),
        currency: 'TMT',
        description: productDescription.trim(),
        status: 'pending',
      }

      let imagePath = productImagePath
      if (selectedImageFile) {
        const extension = selectedImageFile.name.split('.').pop()?.toLowerCase() || 'jpg'
        const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, selectedImageFile, {
            cacheControl: '3600',
            contentType: selectedImageFile.type,
            upsert: false,
          })
        if (uploadError) throw uploadError
        imagePath = filePath
      }
      payload.image_path = imagePath || null

      let result
      if (editingProductId) {
        result = await supabase.from('products').update(payload).eq('id', editingProductId).select('id').single()
      } else {
        result = await supabase.from('products').insert(payload).select('id').single()
      }
      if (result.error) throw result.error

      await loadProducts()
      setProductName('')
      setProductPrice('')
      setProductDescription('')
      setProductImage('')
      setSelectedImageFile(null)
      setProductImagePath('')
      setImageError('')
      setProductGame('Counter-Strike 2')
      setProductCategory('Hasaplar')
      setEditingProductId(null)
      setAuthMode('account')
      alert(editingProductId ? 'Haryt üýtgedildi. Moderasiýa garaşýar.' : 'Haryt baza goşuldy. Moderasiýa garaşýar.')
    } catch (error) {
      console.error('GuArKa product save error:', error)
      alert('Не удалось сохранить товар: ' + russianUiError(error, 'Проверьте данные объявления и попробуйте ещё раз.'))
    } finally {
      setAuthLoading(false)
    }
  }

  function startEditProduct(product) {
    setEditingProductId(product.id)
    setProductName(product.name)
    setProductGame(product.game)
    setProductCategory(product.category)
    setProductPrice(String(product.price))
    setProductDescription(product.description || '')
    setProductImage(product.image || '')
    setProductImagePath(product.imagePath || '')
    setSelectedImageFile(null)
    setImageError('')
    setAuthMode('seller')
  }

  async function createOrder(product) {
    if (!user?.id) {
      setSelected(null)
      setAuthMode('login')
      return
    }
    if (!product?.id || purchaseLoading) return
    setOrderMessage('')
    setInsufficientBalance(false)
    setPurchaseLoading(true)

    try {
      const { error } = await supabase
        .from('orders')
        .insert({ product_id: product.id })

      if (error) {
        console.error('GuArKa order create error:', error)
        const errorText = [error.message, error.details, error.hint].filter(Boolean).join(' ').toLowerCase()
        const isLowBalance = error.code === 'P0001'
          && (errorText.includes('insufficient_balance') || errorText.includes('ýeterlik balans'))
        if (isLowBalance) {
          setInsufficientBalance(true)
          setOrderMessage('Ýeterlik balans ýok. Bu harydy satyn almak üçin balansyňyzy dolduryň.')
        } else {
          setOrderMessage(error.message === 'This product is not available for purchase'
            ? 'Bu haryt indi elýeterli däl.'
            : error.message === 'You cannot buy your own product'
              ? 'Öz harydyňyzy satyn alyp bilmersiňiz.'
              : 'Не удалось создать заказ: ' + russianUiError(error, 'Проверьте баланс и попробуйте ещё раз.'))
        }
        return
      }

      setSelected(null)
      await Promise.all([loadOrders(), loadMyBalance()])
      setPurchaseSuccessProduct(product.name || '')
      setPurchaseSuccessOpen(true)
    } catch (error) {
      console.error('GuArKa order create error:', error)
      setOrderMessage('Не удалось создать заказ: ' + russianUiError(error, 'Проверьте соединение и попробуйте ещё раз.'))
    } finally {
      setPurchaseLoading(false)
    }
  }

  async function moderateProduct(productId, nextStatus) {
    const labels = { active: 'tassyklamak', rejected: 'ret etmek' }
    const confirmed = window.confirm(`Bu bildirişi ${labels[nextStatus]} isleýärsiňizmi?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('products')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', productId)

    if (error) {
      alert('Не удалось изменить объявление: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      return
    }

    await loadProducts()
    alert(nextStatus === 'active' ? 'Bildiriş tassyklanyldy.' : 'Bildiriş ret edildi.')
  }

  async function deleteProduct(productId) {
    const confirmed = window.confirm('Bu harydy pozmak isleýärsiňizmi?')
    if (!confirmed) return
    const { error } = await supabase.from('products').delete().eq('id', productId).eq('seller_id', user.id)
    if (error) {
      alert('Не удалось удалить объявление: ' + russianUiError(error, 'Проверьте соединение и повторите попытку.'))
      return
    }
    if (selected?.id === productId) setSelected(null)
    await loadProducts()
  }

  // Sign out from Supabase.
  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      alert(russianUiError(error, 'Не удалось выполнить действие. Повторите попытку.'))
      return
    }
    setUser(null)
    setAuthMode(null)
    if (isAdminPath) window.location.replace(publicHomePath)
  }

  // Only approved products are visible in the public catalog.
  // Pending/rejected products remain available in the seller account and admin panel.
  const allProducts = sellerProducts.filter((product) => product.status === 'active')

  // Search and category filters
  const filteredProducts = allProducts.filter((product) => {
    const matchesCategory =
      category === 'Ählisi' || product.category === category

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.game.toLowerCase().includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  const visibleProducts = filteredProducts.slice(0, visibleProductCount)

  const adminPendingProducts = sellerProducts.filter((item) => item.status === 'pending').length
  const adminActiveProducts = sellerProducts.filter((item) => item.status === 'active').length
  const adminRejectedProducts = sellerProducts.filter((item) => item.status === 'rejected').length
  const adminPendingOrders = orders.filter((item) => item.status === 'pending').length
  const adminCompletedOrders = orders.filter((item) => item.status === 'completed').length
  const adminAwaitingOrders = orders.filter((item) => item.status === 'awaiting_confirmation').length
  const adminCompletedOrderValue = orders
    .filter((item) => item.status === 'completed' && (!item.currency || item.currency === 'TMT'))
    .reduce((sum, item) => sum + Number(item.price || 0), 0)
  const adminAverageRating = sellerReviews.length
    ? sellerReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / sellerReviews.length
    : null
  const adminSellerCount = new Set(sellerProducts.map((item) => item.sellerId).filter(Boolean)).size
  const activeAdminDisputes = adminDisputes.filter((item) => ['open', 'under_review', 'awaiting_info'].includes(item.status))
  const archivedAdminDisputes = adminDisputes.filter((item) => ['resolved_buyer', 'resolved_seller', 'closed'].includes(item.status))
  const adminOpenDisputes = activeAdminDisputes.length

  useEffect(() => {
    setVisibleProductCount(12)
  }, [category, search])

  useEffect(() => {
    const sentinel = productSentinelRef.current
    if (!sentinel || productsLoading || visibleProductCount >= filteredProducts.length) return
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisibleProductCount((current) => Math.min(current + 12, filteredProducts.length))
      }
    }, { rootMargin: '260px 0px' })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [filteredProducts.length, visibleProductCount, productsLoading])

  return (
    <div className="app">
      <header className="navbar" id="top">
        <div className="navbar-topline">
          <div className="brand-lockup">
            <img className="brand-lockup-icon" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
            <div className="brand-lockup-copy">
              <a className="logo" href={publicHomePath}>GuAr<span>Ka</span></a>
              <small>Oýunlar · Harytlar · Sanly hyzmatlar</small>
              <div className="language-switch" role="group" aria-label="Dil saýla" data-no-translate="true">
                <button
                  type="button"
                  className={siteLanguage === 'tk' ? 'is-active' : ''}
                  aria-pressed={siteLanguage === 'tk'}
                  onClick={() => chooseSiteLanguage('tk')}
                  title="Türkmen dili"
                >
                  <span className="language-code">TM</span>
                  <span>Türkmençe</span>
                </button>
                <button
                  type="button"
                  className={siteLanguage === 'ru' ? 'is-active' : ''}
                  aria-pressed={siteLanguage === 'ru'}
                  onClick={() => chooseSiteLanguage('ru')}
                  title="Русский язык"
                >
                  <span className="language-code">RU</span>
                  <span>Русский</span>
                </button>
              </div>
            </div>
          </div>

          <div className="header-search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              id="top-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') navigateToProducts()
              }}
              placeholder="Поиск игр и товаров"
              aria-label="Поиск игр и товаров"
            />
            <button type="button" aria-label="Перейти к товарам" onClick={navigateToProducts}>⌕</button>
          </div>

          <div className={'nav-actions' + (user ? ' signed-in-actions' : '')}>
            {user ? (
              <>
                <button
                  type="button"
                  className="login nav-action-button nav-account-button"
                  onClick={() => setAuthMode('account')}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>
                  <span>{user.isAdmin ? 'Admin' : user.name}</span>
                  {unreadTotal > 0 && <span className="nav-action-badge">{unreadTotal}</span>}
                </button>

                {(user.isSupportOperator || user.isAdmin) && (
                  <button
                    type="button"
                    className="login nav-action-button nav-operator-button"
                    onClick={() => openSupport(null, 'buyer')}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13v-1a9 9 0 0 1 18 0v1"/><rect x="2.5" y="12" width="4.3" height="7" rx="2"/><rect x="17.2" y="12" width="4.3" height="7" rx="2"/><path d="M18 19c-.5 2-2.2 2.5-5 2.5h-1"/></svg>
                    <span>Operator paneli</span>
                  </button>
                )}

                <button
                  type="button"
                  className="login nav-action-button nav-seller-button"
                  onClick={() => window.location.assign(appRoutePrefix + '/sellers')}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9 5 4h14l2 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>
                  <span>Satyjy bol</span>
                </button>

                <button
                  type="button"
                  className="primary-button nav-action-button nav-logout-button"
                  onClick={logout}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4"/><path d="M8 12h10"/></svg>
                  <span>Çykmak</span>
                </button>
              </>
            ) : (
              <div className="guest-auth-actions">
                <button
                  type="button"
                  className="login nav-seller-info-link"
                  onClick={() => window.location.assign(appRoutePrefix + '/sellers')}
                >
                  <span className="auth-button-icon" aria-hidden="true">▣</span>
                  <span>Satyjy bol</span>
                </button>
                <button
                  type="button"
                  className="login"
                  onClick={() => setAuthMode('login')}
                >
                  <span className="auth-button-icon" aria-hidden="true">↪</span>
                  <span>Giriş</span>
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setAuthMode('register')}
                >
                  <span className="auth-button-icon" aria-hidden="true">♟+</span>
                  <span>Agza bol</span>
                </button>
              </div>
            )}
          </div>
        </div>

      </header>

      <main>
        {!isInfoPage && (
          <>

        <PromoCarousel siteLanguage={siteLanguage} />

        <QuickCatalogStrip
          items={quickCatalogItems}
          onChoose={(name) => {
            setSearch(name)
            setCategory('Ählisi')
            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
          }}
        />

        {/* Products section */}
        <section className="section" id="products">
          <div className="section-heading marketplace-heading">
            <div>
              <h2>Товары продавцов</h2>
              <p>Новые объявления на GuArKa</p>
            </div>
            <span className="view-all">{filteredProducts.length} товаров</span>
          </div>

          <div className="category-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? 'filter active' : 'filter'}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {productsLoading && <p className="auth-description">Harytlar ýüklenýär...</p>}
          {productsError && <p className="auth-error">{productsError}</p>}
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                    />
                  ) : (
                    product.icon
                  )}
                </div>

                <div className="product-info">
                  <small>{product.type}</small>
                  <h3>{product.name}</h3>
                  <p className="product-game">{product.game}</p>
                  {sellerRatingSummary(product.sellerId) ? (
                    <small style={{ display: 'block', marginTop: 5, color: '#f5c451' }}>★ {sellerRatingSummary(product.sellerId).average.toFixed(1)} · {sellerRatingSummary(product.sellerId).count} teswir</small>
                  ) : <small style={{ display: 'block', marginTop: 5, opacity: .6 }}>Täze satyjy · teswir ýok</small>}
                  <button type="button" onClick={() => openSellerProfile(product.sellerId)} style={{ marginTop: 7, padding: 0, border: 0, background: 'transparent', color: '#72aaff', cursor: 'pointer', fontSize: 13, textAlign: 'left' }}>👤 {product.seller} · Satyjynyň profili →</button>

                  <div className="product-bottom">
                    <strong>{product.price} TMT</strong>

                    <button
                      className="buy-button"
                      onClick={() => setSelected(product)}
                    >
                      Seret →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleProductCount < filteredProducts.length && (
            <div className="product-load-sentinel" ref={productSentinelRef} aria-live="polite">
              <span className="product-load-spinner" />
              <span>Загружаем следующие товары...</span>
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="empty-state">
              <span>🔎</span>
              <h3>Haryt tapylmady</h3>
              <p>Başga söz bilen gözläp gör.</p>

              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setCategory('Ählisi')
                }}
              >
                Arassala
              </button>
            </div>
          )}
        </section>

        {/* Product details modal */}
        {selected && (
          <div
            className="modal-overlay"
            onClick={() => setSelected(null)}
          >
            <div
              className="product-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                disabled={purchaseLoading}
                onClick={() => setSelected(null)}
              >
                ✕
              </button>

              <div className="modal-icon">
                {selected.image ? (
                  <img
                    src={selected.image}
                    alt={selected.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                  />
                ) : (
                  selected.icon
                )}
              </div>
              <small>{selected.type}</small>
              <h2>{selected.name}</h2>
              <p>{selected.game}</p>

              {selected.description && (
                <p>{selected.description}</p>
              )}

              {selected.seller && (
                <p style={{ margin: '10px 0' }}>Satyjy: <button type="button" onClick={() => openSellerProfile(selected.sellerId)} style={{ border: 0, background: 'transparent', color: '#72aaff', cursor: 'pointer', fontWeight: 700 }}>{selected.seller} · Profili gör →</button></p>
              )}

              <strong className="modal-price">
                {selected.price} TMT
              </strong>

              <p className="demo-note">
                Satyn alanyňyzda harydyň bahasy balansyňyzdan tutulýar. Satyjy sargydy kabul edenden soň, harydy taýýarlaýar.
              </p>

              {orderMessage && (
                <div className={insufficientBalance ? 'purchase-feedback purchase-feedback-low' : 'purchase-feedback'}>
                  <p>{orderMessage}</p>
                  {insufficientBalance && (
                    <button
                      type="button"
                      className="primary-button purchase-top-up-button"
                      onClick={() => {
                        const publicId = myPublicId || 'укажите ID'
                        setSelected(null)
                        openSupport(
                          null,
                          'buyer',
                          'Salam! Men haryt satyn almak isleýärin, emma balansym ýeterlik däl.\nMeniň GuArKa ID: ' + publicId + '\nHaýyş, balansy doldurmak boýunça kömek ediň.'
                        )
                      }}
                    >
                      ＋ Balansy doldurmak
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                className="primary-button"
                disabled={purchaseLoading}
                onClick={() => createOrder(selected)}
              >
                {purchaseLoading ? 'Sargyt döredilýär...' : '🛒 Satyn almak'}
              </button>
              <button
                className="secondary-button"
                style={{ marginTop: 10 }}
                onClick={() => setSelected(null)}
              >
                Ýap
              </button>
            </div>
          </div>
        )}

        {/* Seller information hub: onboarding, FAQ and marketplace policies */}
          </>
        )}
        {isInfoPage && (
          <InformationPage
            page={infoPage}
            routePrefix={appRoutePrefix}
            onStartSelling={() => setAuthMode(user ? 'seller' : 'login')}
          />
        )}
      </main>


        {/* Authentication and seller modal */}
        {authMode && (
          <div
            className={'modal-overlay' + ((authMode === 'admin' && user?.isAdmin) || authMode === 'adminAccessDenied' || authMode === 'adminInsecureOrigin' ? ' admin-page-overlay' : isAdminPath ? ' admin-login-route-overlay' : '')}
            onClick={() => { if (!isAdminPath) setAuthMode(null) }}
          >
            <div
              className={'auth-modal' + (authMode === 'account' ? ' account-modal' : '') + ((authMode === 'admin' && user?.isAdmin) || authMode === 'adminAccessDenied' || authMode === 'adminInsecureOrigin' ? ' admin-page-content' : isAdminPath ? ' admin-login-route-content' : '')}
              style={authMode === 'sellerProfile' ? { maxHeight: '90vh', overflowY: 'auto' } : undefined}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setAuthMode(null)}
              >
                ✕
              </button>

              {isAdminPath && authMode === 'login' && (
                <header className="admin-route-login-heading">
                  <span className="admin-page-kicker">GUARKA / ЗАКРЫТЫЙ ВХОД</span>
                  <h1>Панель администратора</h1>
                  <p>Войдите под административным аккаунтом. Обычные аккаунты не имеют доступа к этому разделу.</p>
                </header>
              )}
              {authMode === 'adminInsecureOrigin' ? (
                <section className="admin-access-denied admin-insecure-warning">
                  <span className="admin-page-kicker">GUARKA / ЗАЩИЩЁННОЕ СОЕДИНЕНИЕ</span>
                  <div className="auth-icon">🔐</div>
                  <h1>Админ-панель временно недоступна на этом адресе</h1>
                  <p>Для защиты пароля и данных администратора требуется HTTPS. Проверка GitHub показала, что сертификат для guarka.store пока не выдан. Не вводи пароль и не выполняй административные действия на этой HTTP-странице.</p>
                  <div className="admin-denied-actions">
                    <button type="button" className="primary-button" onClick={() => window.location.assign('https://github.com/turkmenbaba11-web/guarka/settings/pages')}>Открыть настройки HTTPS в GitHub</button>
                    <button type="button" className="secondary-button" onClick={() => window.location.replace(publicHomePath)}>Вернуться на сайт</button>
                  </div>
                </section>
              ) : authMode === 'adminAccessDenied' ? (
                <section className="admin-access-denied">
                  <span className="admin-page-kicker">GUARKA / ЗАЩИЩЁННЫЙ РАЗДЕЛ</span>
                  <div className="auth-icon">🔒</div>
                  <h1>Доступ запрещён</h1>
                  <p>Этот раздел доступен только аккаунту с административной ролью GuArKa. Скрытый адрес не заменяет проверку прав.</p>
                  <div className="admin-denied-actions">
                    <button type="button" className="primary-button" onClick={logout}>Выйти из аккаунта</button>
                    <button type="button" className="secondary-button" onClick={() => window.location.replace(publicHomePath)}>Вернуться на сайт</button>
                  </div>
                </section>
              ) : authMode === 'sellerProfile' ? (
                <>
                  {sellerProfileLoading ? (
                    <><div className="auth-icon">👤</div><h2>Profil ýüklenýär...</h2></>
                  ) : sellerProfileError ? (
                    <><div className="auth-icon">⚠️</div><p className="auth-error">{sellerProfileError}</p></>
                  ) : sellerProfile ? (
                    <>
                      <div style={{ width: 82, height: 82, margin: '0 auto 12px', borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(135deg,#123b75,#087bdc)', display: 'grid', placeItems: 'center', fontSize: 34, border: '2px solid rgba(80,160,255,.55)' }}>
                        {sellerProfile.avatar_url ? <img src={sellerProfile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👤'}
                      </div>
                      <h2>{sellerProfile.display_name || sellerProfile.username || 'GuArKa satyjysy'}</h2>
                      {sellerProfile.username && <p className="auth-description">@{sellerProfile.username}</p>}
                      {sellerProfile.bio && <p className="auth-description" style={{ maxWidth: 460, margin: '8px auto 14px', whiteSpace: 'pre-wrap' }}>{sellerProfile.bio}</p>}
                      <div className="account-details" style={{ margin: '16px 0' }}>
                        <div><small>Reýting</small><strong style={{ color: '#f5c451' }}>{sellerRatingSummary(sellerProfile.id) ? `★ ${sellerRatingSummary(sellerProfile.id).average.toFixed(1)} / 5` : 'Täze satyjy'}</strong></div>
                        <div><small>Synlar</small><strong>{sellerReviews.filter((review) => review.seller_id === sellerProfile.id).length}</strong></div>
                        <div><small>Harytlar</small><strong>{sellerProducts.filter((item) => item.sellerId === sellerProfile.id && item.status === 'active').length}</strong></div>
                      </div>
                      {sellerProfile.created_at && <p className="auth-description">GuArKa-a goşulan senesi: {formatAshgabatDate(sellerProfile.created_at)}</p>}
                      <div style={{ textAlign: 'left', marginTop: 18 }}>
                        <h3 style={{ marginBottom: 10 }}>Satyjynyň harytlary</h3>
                        {sellerProducts.filter((item) => item.sellerId === sellerProfile.id && item.status === 'active').length === 0 ? <p className="auth-description">Häzirlikçe işjeň haryt ýok.</p> : (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
                            {sellerProducts.filter((item) => item.sellerId === sellerProfile.id && item.status === 'active').map((item) => (
                              <button type="button" key={item.id} onClick={() => { setAuthMode(null); setSelected(item) }} style={{ textAlign: 'left', padding: 9, borderRadius: 12, border: '1px solid rgba(100,160,255,.2)', background: 'rgba(255,255,255,.04)', color: 'inherit', cursor: 'pointer', minWidth: 0 }}>
                                {item.image ? <img src={item.image} alt={item.name} style={{ width: '100%', aspectRatio: '5/4', objectFit: 'cover', borderRadius: 8 }} /> : <div style={{ aspectRatio: '5/4', display: 'grid', placeItems: 'center', fontSize: 28 }}>🎮</div>}
                                <strong style={{ display: 'block', fontSize: 13, marginTop: 7 }}>{item.name}</strong>
                                <small style={{ color: '#65a8ff' }}>{item.price} TMT</small>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'left', marginTop: 20 }}>
                        <h3 style={{ marginBottom: 10 }}>Soňky alyjylaryň synlary</h3>
                        {sellerReviews.filter((review) => review.seller_id === sellerProfile.id).length === 0 ? <p className="auth-description">Bu satyjy barada entek syn ýok.</p> : sellerReviews.filter((review) => review.seller_id === sellerProfile.id).map((review) => (
                          <div key={review.id} style={{ padding: 12, marginBottom: 9, borderRadius: 12, background: 'rgba(255,255,255,.045)', border: '1px solid rgba(255,255,255,.08)' }}>
                            <div style={{ color: '#f5c451', fontWeight: 800 }}>{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))} <small style={{ color: 'inherit' }}>{review.rating}/5</small></div>
                            <p style={{ margin: '7px 0', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{review.comment}</p>
                            <small style={{ opacity: .6 }}>{formatAshgabatDate(review.created_at)}</small>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  <button className="primary-button auth-submit" onClick={() => isAdminPath ? window.location.replace(publicHomePath) : setAuthMode(null)}>Вернуться на сайт</button>
                </>
              ) : authMode === 'editProfile' ? (
                <>
                  <div className="auth-icon">✨</div>
                  <h2>Profili redaktirlemek</h2>
                  <p className="auth-description">Suratyňyzy, adyňyzy we özüňiz barada maglumatlary üýtgediň.</p>
                  <form onSubmit={saveProfile}>
                    <div style={{ width: 96, height: 96, margin: '0 auto 12px', borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(135deg,#123b75,#087bdc)', display: 'grid', placeItems: 'center', fontSize: 36, border: '2px solid rgba(80,160,255,.55)' }}>
                      {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👤'}
                    </div>
                    <label className="auth-field">Profil suraty
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadProfileAvatar} disabled={profileUploading} />
                    </label>
                    {profileUploading && <p className="auth-description">Surat ýüklenýär...</p>}
                    <label className="auth-field">Adyňyz
                      <input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={50} required />
                    </label>
                    <label className="auth-field">Ulanyjy ady
                      <input value={profileUsername} onChange={(event) => setProfileUsername(event.target.value)} maxLength={30} placeholder="mysal: guarka_user" />
                    </label>
                    <label className="auth-field">Özüňiz barada
                      <textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} maxLength={300} rows={4} placeholder="Özüňiz we satýan harytlaryňyz barada gysgaça ýazyň..." />
                      <small style={{ opacity: .65 }}>{profileBio.length}/300</small>
                    </label>
                    {profileError && <p className="auth-error">{profileError}</p>}
                    <button className="primary-button auth-submit" type="submit" disabled={profileSaving || profileUploading}>{profileSaving ? 'Saklanýar...' : 'Üýtgeşmeleri sakla'}</button>
                  </form>
                  <button className="secondary-button auth-submit" type="button" onClick={() => setAuthMode('account')}>Yza</button>
                </>
              ) : authMode === 'chat' && activeChatOrder ? (
                <>
                  <div className="auth-icon">💬</div>
                  <h2>Sargyt boýunça çat</h2>
                  <p className="auth-description">{activeChatOrder.product_name} · {activeChatOrder.price} {activeChatOrder.currency}</p>
                  <div style={{ height: 330, overflowY: 'auto', padding: 12, borderRadius: 14, background: 'rgba(255,255,255,.045)', border: '1px solid rgba(255,255,255,.1)', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {chatLoading ? <p className="auth-description">Hatlar ýüklenýär...</p> : chatMessages.length === 0 ? <p className="auth-description">Ilkinji haty siz ýazyň.</p> : chatMessages.map((message) => (
                      <div key={message.id} style={{ alignSelf: message.is_system ? 'center' : message.sender_id === user?.id ? 'flex-end' : 'flex-start', maxWidth: message.is_system ? '96%' : '85%', padding: '9px 12px', borderRadius: 12, background: message.is_system ? 'rgba(255,180,0,.14)' : message.sender_id === user?.id ? 'rgba(40,130,255,.28)' : 'rgba(255,255,255,.1)' }}>
                        {message.is_system && <small style={{ display: 'block', fontWeight: 700, opacity: .8, marginBottom: 4 }}>GuArKa · Ulgam habary</small>}<div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.body}</div>
                        <small style={{ opacity: .65 }}>{formatAshgabatDateTime(message.created_at)}</small>
                      </div>
                    ))}
                  </div>
                  {chatError && <p className="auth-error">{chatError}</p>}
                  <form onSubmit={sendChatMessage} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <input value={chatDraft} onChange={(e) => setChatDraft(e.target.value)} maxLength={3000} placeholder="Habaryňyzy ýazyň..." style={{ flex: 1, minWidth: 0 }} />
                    <button className="primary-button" type="submit" disabled={!chatDraft.trim()}>Iber</button>
                  </form>
                  <button className="secondary-button auth-submit" onClick={() => { setAuthMode('account'); setActiveChatOrder(null) }}>Yza</button>
                </>
              ) : authMode === 'admin' && user?.isAdmin ? (
                <>
                  <header className="admin-page-header" id="admin-overview">
                    <div className="admin-page-heading">
                      <span className="admin-page-kicker">GUARKA / УПРАВЛЕНИЕ</span>
                      <h1>Панель администратора</h1>
                      <p>Обзор площадки, пользователи, товары и заказы</p>
                    </div>
                    <button type="button" className="admin-back-button" onClick={() => isAdminPath ? window.location.replace(publicHomePath) : setAuthMode(null)}>
                      <span aria-hidden="true">←</span> На сайт
                    </button>
                  </header>

                  <nav className="admin-page-nav" aria-label="Разделы панели администратора">
                    <a href="#admin-overview">Обзор</a>
                    <button type="button" onClick={() => openAdminSection('admin-users')}>Пользователи</button>
                    <button type="button" onClick={() => openAdminSection('admin-moderation')}>Модерация</button>
                    <button type="button" onClick={() => openAdminSection('admin-disputes')}>Споры</button>
                    <button type="button" onClick={() => openAdminSection('admin-orders')}>Заказы</button>
                    <button type="button" onClick={() => openAdminSection('admin-security')}>Смена пароля</button>
                    <button type="button" className="admin-page-support-link" onClick={() => openSupport(null, 'buyer')}>Поддержка и обращения</button>
                  </nav>

                  <section className="admin-overview-grid" aria-label="Основная статистика GuArKa">
                    <article className="admin-overview-card">
                      <span>Всего пользователей</span>
                      <strong>{adminMetrics?.totalRegistered ?? '—'}</strong>
                      <small>Зарегистрированные аккаунты</small>
                    </article>
                    <article className="admin-overview-card is-online">
                      <span>Сейчас на сайте</span>
                      <strong>{adminMetrics?.onlineNow ?? '—'}</strong>
                      <small>Активность за последние 2 минуты</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Посетители сегодня</span>
                      <strong>{adminMetrics?.todayVisitors ?? '—'}</strong>
                      <small>Уникальные посетители</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Всего объявлений</span>
                      <strong>{sellerProducts.length}</strong>
                      <small>{adminSellerCount} продавцов с объявлениями</small>
                    </article>
                    <article className="admin-overview-card is-warning">
                      <span>На модерации</span>
                      <strong>{adminPendingProducts}</strong>
                      <small>Ожидают решения администратора</small>
                    </article>
                    <article className="admin-overview-card is-success">
                      <span>Опубликовано</span>
                      <strong>{adminActiveProducts}</strong>
                      <small>Активные объявления</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Отклонено</span>
                      <strong>{adminRejectedProducts}</strong>
                      <small>Объявления, не прошедшие проверку</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Всего заказов</span>
                      <strong>{ordersLoading ? '…' : orders.length}</strong>
                      <small>{adminPendingOrders} новых · {adminAwaitingOrders} ждут подтверждения</small>
                    </article>
                    <article className="admin-overview-card is-success">
                      <span>Завершённые заказы</span>
                      <strong>{adminCompletedOrders}</strong>
                      <small>Успешно закрытые сделки</small>
                    </article>
                    <article className="admin-overview-card is-warning">
                      <span>Открытые споры</span>
                      <strong>{adminDisputesLoading ? '…' : adminOpenDisputes}</strong>
                      <small>{adminDisputes.length} споров всего</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Отзывы покупателей</span>
                      <strong>{sellerReviews.length}</strong>
                      <small>{adminAverageRating === null ? 'Пока нет оценок' : 'Средняя оценка ' + adminAverageRating.toFixed(1) + ' / 5'}</small>
                    </article>
                    <article className="admin-overview-card">
                      <span>Сумма завершённых заказов</span>
                      <strong>{adminCompletedOrderValue.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} TMT</strong>
                      <small>Объём заказов, не прибыль GuArKa</small>
                    </article>
                  </section>
                  <p className="admin-overview-updated">
                    Статистика обновляется автоматически каждую минуту.
                    {adminLastUpdated ? ' Последнее обновление: ' + formatAshgabatTime(adminLastUpdated) : ''}
                  </p>

                  <details className="admin-accordion" id="admin-users">
                    <summary className="admin-accordion-summary"><span><strong>Пользователи и статистика</strong><small>Счётчики, поиск по GuArKa ID и карточки пользователей</small></span><b>{adminUsers.length}</b></summary>
                    <section className="admin-users-panel">
                    <div className="admin-users-title-row">
                      <div>
                        <h3>Ulanyjylar we statistika</h3>
                        <p>Hasaba alnanlar, şu wagt sahypadakylar we şu gün gelenler.</p>
                      </div>
                      <button type="button" className="secondary-button admin-refresh-button" onClick={loadAdminDashboard} disabled={adminLoading}>
                        {adminLoading ? '...' : '⟳ Täzele'}
                      </button>
                    </div>

                    <div className="admin-stat-grid">
                      <div className="admin-stat-card">
                        <span>Jemi hasaba alnan</span>
                        <strong>{adminMetrics?.totalRegistered ?? '—'}</strong>
                        <small>Ulanyjy hasaplary</small>
                      </div>
                      <div className="admin-stat-card is-online">
                        <span>Häzir sahypada</span>
                        <strong>{adminMetrics?.onlineNow ?? '—'}</strong>
                        <small>Soňky 2 minutda işjeň</small>
                      </div>
                      <div className="admin-stat-card">
                        <span>Şu gün geldiler</span>
                        <strong>{adminMetrics?.todayVisitors ?? '—'}</strong>
                        <small>{adminMetrics?.today || 'Şu gün'} · sessiýalar / hasaplar</small>
                      </div>
                    </div>
                    <p className="admin-stats-footnote">
                      Sanlar her 60 sekuntda täzelenýär. Onlaýn sany 2 minutlyk işjeňlige görä hasaplanýar.
                    </p>

                    <form className="admin-user-search" onSubmit={searchAdminUsers}>
                      <input
                        type="search"
                        value={adminSearch}
                        onChange={(event) => setAdminSearch(event.target.value)}
                        placeholder="GuArKa ID (GK-000001) ýa-da +993 telefon..."
                        aria-label="Ulanyjyny ID ýa-da telefon boýunça gözle"
                      />
                      <button type="submit" className="primary-button" disabled={adminLoading}>
                        {adminLoading ? 'Gözlenýär...' : 'Gözle'}
                      </button>
                      {adminSearch && <button type="button" className="secondary-button" onClick={() => { setAdminSearch(''); setAdminUserDetails(null); loadAdminDashboard() }}>Arassala</button>}
                    </form>
                    {adminError && <p className="auth-error">{adminError}</p>}

                    <div className="admin-user-list">
                      <div className="admin-user-list-heading">
                        <strong>{adminSearch.trim() ? 'Gözleg netijeleri' : 'Soňky hasaba alnanlar'}</strong>
                        <span>{adminUsers.length}</span>
                      </div>
                      {adminLoading && !adminUsers.length ? (
                        <p className="auth-description">Ulanyjylar ýüklenýär...</p>
                      ) : adminUsers.length === 0 ? (
                        <p className="auth-description">Görkezmäge ulanyjy ýok.</p>
                      ) : adminUsers.map((item) => (
                        <button type="button" className={'admin-user-row' + (adminUserDetails?.account?.id === item.id ? ' selected' : '')} key={item.id} onClick={() => openAdminUserDetails(item)}>
                          <span className="admin-user-avatar">{item.avatarUrl ? <img src={item.avatarUrl} alt="" /> : '👤'}</span>
                          <span className="admin-user-main">
                            <strong>{item.displayName || item.username || 'Ulanyjy'}</strong>
                            <small>{item.publicId || 'ID ýok'} · {item.phone || 'Telefon ýok'}</small>
                          </span>
                          <span className="admin-user-date">{item.createdAt ? formatAshgabatDate(item.createdAt) : ''}</span>
                        </button>
                      ))}
                    </div>

                    {adminUserDetailsLoading && <p className="auth-description">Ulanyjy maglumatlary ýüklenýär...</p>}
                    {adminUserDetails && (
                      <div className="admin-user-detail">
                        <div className="admin-user-detail-top">
                          <div>
                            <span className="admin-detail-kicker">Ulanyjy profili</span>
                            <h4>{adminUserDetails.account.displayName || adminUserDetails.account.username || 'Ulanyjy'}</h4>
                            <strong className="admin-detail-id">{adminUserDetails.account.publicId || 'ID ýok'}</strong>
                          </div>
                          <button type="button" className="secondary-button" onClick={() => setAdminUserDetails(null)}>Ýap</button>
                        </div>
                        <div className="admin-detail-grid">
                          <div><small>Telefon</small><strong>{adminUserDetails.account.phone || '—'}</strong></div>
                          <div><small>E-poçta</small><strong>{adminUserDetails.account.email || 'Ýok'}</strong></div>
                          <div><small>Ulanyjy ady</small><strong>{adminUserDetails.account.username ? '@' + adminUserDetails.account.username : '—'}</strong></div>
                          <div><small>Hasaba alnan</small><strong>{adminUserDetails.account.createdAt ? formatAshgabatDateTime(adminUserDetails.account.createdAt) : '—'}</strong></div>
                          <div><small>Soňky giriş</small><strong>{adminUserDetails.account.lastSignInAt ? formatAshgabatDateTime(adminUserDetails.account.lastSignInAt) : 'Entäk giren däl'}</strong></div>
                          <div><small>Telefon tassyklanan</small><strong>{adminUserDetails.account.phoneConfirmedAt ? 'Hawa' : 'Ýok'}</strong></div>
                          <div><small>Hasap görnüşi</small><strong>{adminUserDetails.account.role === 'admin' ? 'Administrator' : adminUserDetails.account.role === 'support_operator' ? 'Operator' : 'Adaty ulanyjy'}</strong></div>
                          <div><small>Auth ID</small><strong className="admin-uuid">{adminUserDetails.account.id}</strong></div>
                        </div>
                        {adminUserDetails.account.bio && <p className="admin-user-bio">{adminUserDetails.account.bio}</p>}
                        <div className="admin-detail-counts">
                          <span><strong>{adminUserDetails.counts.products}</strong> Haryt</span>
                          <span><strong>{adminUserDetails.counts.orders}</strong> Sargyt</span>
                          <span><strong>{adminUserDetails.counts.reviews}</strong> Syn</span>
                        </div>

                        <div className="admin-wallet-panel">
                          <div className="admin-wallet-balance">
                            <div>
                              <small>Ulanyjynyň balansy</small>
                              <strong>{Number(adminUserDetails.balance || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {adminUserDetails.balanceCurrency || 'TMT'}</strong>
                              <span>{adminUserDetails.account.publicId}</span>
                            </div>
                            <span className="admin-wallet-icon">₮</span>
                          </div>
                          <h5>Balansy doldurmak</h5>
                          <p>Diňe administrator bu ID boýunça ulanyjynyň balansyna pul goşup biler. Her amal taryhda saklanýar.</p>
                          <form onSubmit={submitAdminBalanceCredit} className="admin-wallet-form">
                            <label className="auth-field">Goşuljak möçber (TMT)
                              <input type="number" inputMode="decimal" min="0.01" max="10000000" step="0.01" value={adminCreditAmount} onChange={(event) => setAdminCreditAmount(event.target.value)} placeholder="Meselem: 100" required />
                            </label>
                            <label className="auth-field">Amalyň düşündirişi
                              <input type="text" maxLength={300} minLength={3} value={adminCreditDescription} onChange={(event) => setAdminCreditDescription(event.target.value)} required />
                            </label>
                            {adminCreditError && <p className="auth-error">{adminCreditError}</p>}
                            {adminCreditNotice && <p className="recovery-success-message">{adminCreditNotice}</p>}
                            <button type="submit" className="primary-button auth-submit" disabled={adminCreditBusy || !(Number(adminCreditAmount) > 0) || adminCreditDescription.trim().length < 3}>
                              {adminCreditBusy ? 'Goşulýar...' : '＋ Balansa pul goş'}
                            </button>
                          </form>
                          <h5>Balans amallarynyň taryhy</h5>
                          {adminUserDetails.balanceTransactions?.length ? adminUserDetails.balanceTransactions.map((transaction) => (
                            <div className="wallet-history-row admin-wallet-history-row" key={transaction.id}>
                              <span><b>+{Number(transaction.amount).toFixed(2)} TMT</b><small>{transaction.description}</small><small className="admin-uuid">Admin ID: {transaction.created_by}</small></span>
                              <time>{formatAshgabatDateTime(transaction.created_at)}</time>
                            </div>
                          )) : <p className="admin-empty-note">Entäk balans doldurylmady.</p>}
                        </div>

                        <h5>Harytlary</h5>
                        {adminUserDetails.products.length ? adminUserDetails.products.map((item) => (
                          <div className="admin-activity-row" key={item.id}>
                            <strong>{item.name}</strong>
                            <small>{item.game} · {item.category} · {item.price} {item.currency} · {item.status}</small>
                          </div>
                        )) : <p className="admin-empty-note">Haryt ýerleşdirmändir.</p>}
                        <h5>Sargytlary</h5>
                        {adminUserDetails.orders.length ? adminUserDetails.orders.map((item) => (
                          <div className="admin-activity-row" key={item.id}>
                            <strong>{item.product_name}</strong>
                            <small>{item.price} {item.currency} · {item.status} · {item.buyer_id === adminUserDetails.account.id ? 'Alyjy' : 'Satyjy'}</small>
                            <small className="admin-uuid">ID: {item.id}</small>
                          </div>
                        )) : <p className="admin-empty-note">Sargyt ýok.</p>}
                        <h5>Satyjy synlary</h5>
                        {adminUserDetails.reviews.length ? adminUserDetails.reviews.map((item) => (
                          <div className="admin-activity-row" key={item.id}>
                            <strong>★ {item.rating}/5</strong>
                            <small>{item.seller_id === adminUserDetails.account.id ? 'Satyjy hökmünde alnan syn' : 'Alyjy hökmünde ýazylan syn'} · {item.comment || 'Teswir ýazylmady'}</small>
                          </div>
                        )) : <p className="admin-empty-note">Teswir ýok.</p>}
                        <p className="admin-user-bio">Howpsuzlyk üçin parol hiç ýerde görkezilmeýär.</p>
                      </div>
                    )}
                    {adminLastUpdated && <p className="admin-stats-footnote">Täzelenen wagty: {formatAshgabatTime(adminLastUpdated)}</p>}
                  </section>
                  </details>

                  <details className="admin-accordion" id="admin-moderation">
                    <summary className="admin-accordion-summary"><span><strong>Модерация объявлений</strong><small>Проверка новых товаров и публикация</small></span><b>{adminPendingProducts}</b></summary>
                    <div className="my-products admin-moderation-section" style={{ marginTop: 0, textAlign: 'left' }}>
                    <h3 style={{ marginBottom: 12 }}>Barlag garaşýan bildirişler</h3>
                    {sellerProducts.filter((item) => item.status === 'pending').length === 0 ? (
                      <p className="auth-description">Häzirlikçe barlanmadyk bildiriş ýok.</p>
                    ) : sellerProducts.filter((item) => item.status === 'pending').map((product) => (
                      <div key={product.id} className="my-product-row" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginBottom: 12, border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, flexWrap: 'wrap' }}>
                        <div style={{ width: 64, height: 64, flexShrink: 0, overflow: 'hidden', borderRadius: 10, background: 'rgba(255,255,255,.08)' }}>
                          {product.image ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>🎮</span>}
                        </div>
                        <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                          <strong>{product.name}</strong>
                          <small style={{ display: 'block', opacity: .7 }}>{product.game} · {product.category}</small>
                          <small style={{ display: 'block', opacity: .7 }}>{product.price} TMT · {product.seller}</small>
                          <p style={{ margin: '6px 0', fontSize: 13 }}>{product.description}</p>
                        </div>
                        <button type="button" className="primary-button" onClick={() => moderateProduct(product.id, 'active')}>Tassyklamak</button>
                        <button type="button" className="secondary-button" onClick={() => moderateProduct(product.id, 'rejected')}>Ret etmek</button>
                      </div>
                    ))}
                  </div>
                  </details>
                  <details className="admin-accordion" id="admin-security">
                    <summary className="admin-accordion-summary"><span><strong>Смена пароля пользователя</strong><small>Открывается только по запросу администратора</small></span><b>＋</b></summary>
                    <div className="admin-password-panel" style={{ marginTop: 0 }}>
                    <h3>Ulanyjynyň parolyny üýtgetmek</h3>
                    <p className="auth-description">Ulanyjynyň telefon belgisini we täze paroly giriziň. Ilki bilen hasabyň eýesiniň şahsyýetini goldaw arkaly tassyklaň.</p>
                    <form onSubmit={changeUserPassword}>
                      <label className="auth-field">Ulanyjynyň telefon belgisi
                        <TurkmenPhoneField value={adminPasswordPhone} onChange={setAdminPasswordPhone} />
                      </label>
                      <label className="auth-field">Täze parol
                        <input type="password" value={adminPasswordValue} onChange={(event) => setAdminPasswordValue(event.target.value)} minLength={6} maxLength={72} placeholder="Iň azyndan 6 belgi" required />
                      </label>
                      {adminPasswordError && <p className="auth-error">{adminPasswordError}</p>}
                      {adminPasswordNotice && <p className="recovery-success-message">{adminPasswordNotice}</p>}
                      <button type="submit" className="primary-button auth-submit" disabled={adminPasswordBusy || !adminPasswordPhone.trim() || adminPasswordValue.length < 6}>{adminPasswordBusy ? 'Üýtgedilýär...' : 'Täze paroly bellemek'}</button>
                    </form>
                  </div>
                  </details>
                  <details className="admin-accordion" id="admin-disputes">
                    <summary className="admin-accordion-summary"><span><strong>Споры покупателей и продавцов</strong><small>Активные споры — {activeAdminDisputes.length}; завершённые — {archivedAdminDisputes.length}</small></span><b>{activeAdminDisputes.length}</b></summary>
                    <section className="admin-disputes-section" aria-label="Рассмотрение активных споров">
                    <div className="admin-disputes-heading">
                      <div>
                        <h3>Споры покупателей и продавцов</h3>
                        <p>Проверяй детали, фиксируй решение и меняй статус рассмотрения.</p>
                      </div>
                      <button type="button" className="secondary-button" onClick={loadAdminDisputes} disabled={adminDisputesLoading}>
                        {adminDisputesLoading ? 'Загрузка…' : 'Обновить'}
                      </button>
                    </div>
                    <p className="admin-disputes-safety-note">
                      Изменение статуса и запись решения не переводят деньги и не меняют баланс. Финансовое урегулирование должно выполняться отдельной проверенной операцией.
                    </p>
                    {adminDisputesError && <p className="auth-error">{adminDisputesError}</p>}
                    {adminDisputesLoading && !adminDisputes.length ? (
                      <p className="auth-description">Загрузка споров…</p>
                    ) : activeAdminDisputes.length === 0 ? (
                      <p className="auth-description">Активных споров сейчас нет. Завершённые споры доступны в архиве ниже.</p>
                    ) : activeAdminDisputes.map((dispute) => (
                      <details className="admin-dispute-item" key={dispute.id}>
                        <summary className="admin-dispute-item-summary">
                          <span className="admin-dispute-item-main">
                            <strong>{dispute.reason}</strong>
                            <small>{formatAshgabatDateTime(dispute.created_at)} · Заказ: {dispute.order_id}</small>
                          </span>
                          <span className={'admin-dispute-status status-' + dispute.status}>{({
                            open: 'Открыт',
                            under_review: 'На рассмотрении',
                            awaiting_info: 'Ожидает информацию',
                            resolved_buyer: 'Решён в пользу покупателя',
                            resolved_seller: 'Решён в пользу продавца',
                            closed: 'Закрыт',
                          })[dispute.status] || dispute.status}</span>
                        </summary>
                        <article className="admin-dispute-card">
                          <p>{dispute.details}</p>
                          <div className="admin-dispute-meta">
                            <span>ID заказа: {dispute.order_id}</span>
                          </div>
                        <label className="auth-field">Заметка администратора
                          <textarea rows={2} maxLength={4000} value={adminDisputeNotes[dispute.id] ?? dispute.admin_note ?? ''} onChange={(event) => setAdminDisputeNotes((current) => ({ ...current, [dispute.id]: event.target.value }))} placeholder="Внутренняя заметка по спору"/>
                        </label>
                        <label className="auth-field">Решение / итог рассмотрения
                          <textarea rows={2} maxLength={4000} value={adminDisputeResolutions[dispute.id] ?? dispute.resolution ?? ''} onChange={(event) => setAdminDisputeResolutions((current) => ({ ...current, [dispute.id]: event.target.value }))} placeholder="Опиши принятое решение"/>
                        </label>
                        <div className="admin-dispute-actions">
                          <button type="button" className="secondary-button" disabled={adminDisputeBusy === dispute.id} onClick={() => updateAdminDispute(dispute, 'under_review')}>На рассмотрение</button>
                          <button type="button" className="secondary-button" disabled={adminDisputeBusy === dispute.id} onClick={() => updateAdminDispute(dispute, 'awaiting_info')}>Запросить данные</button>
                          <button type="button" className="primary-button" disabled={adminDisputeBusy === dispute.id} onClick={() => updateAdminDispute(dispute, 'resolved_buyer')}>В пользу покупателя</button>
                          <button type="button" className="primary-button" disabled={adminDisputeBusy === dispute.id} onClick={() => updateAdminDispute(dispute, 'resolved_seller')}>В пользу продавца</button>
                          <button type="button" className="secondary-button" disabled={adminDisputeBusy === dispute.id} onClick={() => updateAdminDispute(dispute, 'closed')}>Закрыть без решения</button>
                          {adminDisputeBusy === dispute.id && <span className="admin-dispute-saving">Сохраняю…</span>}
                        </div>
                        </article>
                      </details>
                    ))}
                    {archivedAdminDisputes.length > 0 && (
                      <details className="admin-dispute-archive">
                        <summary>Архив завершённых споров ({archivedAdminDisputes.length})</summary>
                        <div className="admin-dispute-archive-list">
                          {archivedAdminDisputes.map((dispute) => (
                            <article className="admin-dispute-archive-row" key={dispute.id}>
                              <div>
                                <strong>{dispute.reason}</strong>
                                <small>{formatAshgabatDateTime(dispute.created_at)} · Заказ: {dispute.order_id}</small>
                                {dispute.resolution && <p>{dispute.resolution}</p>}
                              </div>
                              <span className={'admin-dispute-status status-' + dispute.status}>{({
                                resolved_buyer: 'Решён в пользу покупателя',
                                resolved_seller: 'Решён в пользу продавца',
                                closed: 'Закрыт без решения',
                              })[dispute.status] || dispute.status}</span>
                            </article>
                          ))}
                        </div>
                      </details>
                    )}
                  </section>
                  </details>

                  <details className="admin-accordion" id="admin-orders">
                    <summary className="admin-accordion-summary"><span><strong>Все заказы</strong><small>История заказов и переход к чату</small></span><b>{orders.length}</b></summary>
                    <div className="my-products admin-orders-section" style={{ marginTop: 0, textAlign: 'left' }}>
                    <h3 style={{ marginBottom: 12 }}>Ähli sargytlar ({orders.length})</h3>
                    {ordersLoading ? (
                      <p className="auth-description">Sargytlar ýüklenýär...</p>
                    ) : orders.length === 0 ? (
                      <p className="auth-description">Entek sargyt ýok.</p>
                    ) : orders.map((order) => (
                      <div key={order.id} className="my-product-row" style={{ padding: 12, marginBottom: 10, border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }}>
                        <strong>{order.product_name}</strong>
                        <small style={{ display: 'block', opacity: .7 }}>{order.price} {order.currency} · {({ pending: 'Täze', accepted: 'Kabul edildi', rejected: 'Ret edildi', awaiting_confirmation: 'Alyjynyň tassyklamagyna garaşýar', disputed: 'Goldawa ýüz tutuldy', completed: 'Tamamlandy', cancelled: 'Bes edildi' })[order.status] || order.status}</small>
                        <small style={{ display: 'block', opacity: .65 }}>Sargyt ID: {order.id}</small>
                        <button type="button" className="secondary-button" style={{ marginTop: 8 }} onClick={() => openOrderChat(order)}>💬 Çat</button>
                      </div>
                    ))}
                  </div>
                  </details>
                  <button className="primary-button auth-submit" onClick={() => isAdminPath ? window.location.replace(publicHomePath) : setAuthMode(null)}>На главную</button>
                </>
              ) : authMode === 'seller' ? (
                <>
                  <div className="auth-icon">🏪</div>

                  <h2>{editingProductId ? 'Harydy üýtget' : 'Satyjy kabineti'}</h2>

                  <p className="auth-description">
                    GuArKa-da öz harytlaryňyzy ýerleşdiriň!
                  </p>

                  <form onSubmit={handleAddProduct}>
                    <label className="auth-field">
                      Harydyň ady

                      <input
                        type="text"
                        placeholder="CS2 Prime Account"
                        value={productName}
                        onChange={(event) => setProductName(event.target.value)}
                        required
                      />
                    </label>

                    <label className="auth-field">
                      Oýun

                      <select
                        value={productGame}
                        onChange={(event) => setProductGame(event.target.value)}
                      >
                        <optgroup label="Oýunlar">
                          {games.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
                        </optgroup>
                        <optgroup label="Programmalar">
                          {apps.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
                        </optgroup>
                        <option>Başga</option>
                      </select>
                    </label>

                    <label className="auth-field">
                      Kategoriýa

                      <select
                        value={productCategory}
                        onChange={(event) => setProductCategory(event.target.value)}
                      >
                        <option value="Hasaplar">Hasaplar</option>
                        <option value="Walýuta">Walýuta</option>
                        <option value="Predmetler">Predmetler</option>
                        <option value="Sowgatlar">Sowgatlar</option>
                      </select>
                    </label>

                    <label className="auth-field">
                      Bahasy (TMT)

                      <input
                        type="number"
                        min="1"
                        placeholder="150"
                        value={productPrice}
                        onChange={(event) => setProductPrice(event.target.value)}
                        required
                      />
                    </label>

                    <label className="auth-field">
                      Harydyň suraty (JPG, PNG ýa-da WebP, iň köp 5 MB)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                      />
                    </label>

                    {imageError && (
                      <p className="auth-error">{imageError}</p>
                    )}

                    {productImage && (
                      <div style={{ margin: '12px 0' }}>
                        <p className="auth-description">Suratyň öňünden görnüşi:</p>
                        <img
                          src={productImage}
                          alt="Harydyň öňünden görnüşi"
                          style={{ width: '100%', maxHeight: '220px', objectFit: 'contain', borderRadius: '12px' }}
                        />
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => {
                            setProductImage('')
                            setSelectedImageFile(null)
                            setProductImagePath('')
                            setImageError('')
                          }}
                        >
                          Suraty aýyr
                        </button>
                      </div>
                    )}

                    <label className="auth-field">
                      Harydyň beýany

                      <textarea
                        rows={4}
                        placeholder="Haryt barada maglumat..."
                        value={productDescription}
                        onChange={(event) => setProductDescription(event.target.value)}
                        required
                      />
                    </label>

                    <button
                      type="submit"
                      className="primary-button auth-submit"
                      disabled={authLoading}
                    >
                      {editingProductId ? '💾 Üýtgetmeleri sakla' : '🚀 Harydy çap et'}
                    </button>
                    {editingProductId && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => {
                          setEditingProductId(null)
                          setProductName('')
                          setProductPrice('')
                          setProductDescription('')
                          setProductImage('')
                          setImageError('')
                          setProductGame('Counter-Strike 2')
                          setProductCategory('Hasaplar')
                          setAuthMode('account')
                        }}
                      >
                        Ýatyr
                      </button>
                    )}
                  </form>
                </>
              ) : authMode === 'account' ? (
                <>
                  <div className="auth-icon">👤</div>

                  <h2>Şahsy kabinet</h2>

                  <p className="auth-description">
                    GuArKa-daky hasabyňyz
                  </p>
                  <button type="button" className="secondary-button auth-submit" onClick={openProfileEditor}>✏️ Profili redaktirlemek</button>

                  <div className="wallet-card">
                    <div className="wallet-topline">
                      <div>
                        <small>MENIŇ BALANSYM</small>
                        <strong>{balanceLoading ? '...' : (myBalance ?? 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span>TMT</span></strong>
                      </div>
                      <button
                        type="button"
                        className="wallet-add-button"
                        aria-label="Balansy doldurmak"
                        onClick={() => openSupport(null, 'buyer', 'Salam! Men balansymy doldurmak isleýärin.\nMeniň GuArKa ID: ' + (myPublicId || 'укажите ID') + '\nHaýyş, balansy doldurmak boýunça kömek ediň.')}
                      >
                        +
                      </button>
                    </div>
                    <div className="wallet-bottomline">
                      <span>GuArKa hasabyňyzyň serişdeleri</span>
                      <button type="button" onClick={() => openSupport(null, 'buyer', 'Salam! Men balansymy doldurmak isleýärin.\nMeniň GuArKa ID: ' + (myPublicId || 'укажите ID') + '\nHaýyş, balansy doldurmak boýunça kömek ediň.')}>Balansy doldurmak</button>
                    </div>
                    {balanceError && <p className="auth-error">{balanceError}</p>}
                    {balanceTransactions.length > 0 && (
                      <div className="wallet-history">
                        <strong>Soňky amallar</strong>
                        {balanceTransactions.slice(0, 5).map((transaction) => (
                          <div className="wallet-history-row" key={transaction.id}>
                            <span><b>+{Number(transaction.amount).toFixed(2)} TMT</b><small>{transaction.description}</small></span>
                            <time>{formatAshgabatDate(transaction.created_at)}</time>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="account-public-id">
                    <div>
                      <small>GuArKa ID</small>
                      <strong>{myPublicId || 'ID ýüklenýär...'}</strong>
                    </div>
                    <span>Şu ID-ni goldaw ýa-da administrator bilen habarlaşanyňyzda ulanyp bilersiňiz.</span>
                  </div>

                  <div className="account-details">
                    <div>
                      <small>Ulanyjy ady</small>
                      <strong>{user?.name}</strong>
                    </div>

                    <div>
                      <small>Telefon belgisi</small>
                      <strong>{user?.phone}</strong>
                    </div>

                    <div>
                      <small>Hasap görnüşi</small>
                      <strong>{user?.isAdmin ? 'Administrator' : 'Adaty ulanyjy'}</strong>
                    </div>
                  </div>

                  <div className="my-products" style={{ marginTop: 24, textAlign: 'left' }}>
                    <h3 style={{ marginBottom: 12 }}>Meniň harytlarym ({sellerProducts.filter((item) => item.sellerId === user?.id).length})</h3>
                    {sellerProducts.filter((item) => item.sellerId === user?.id).length === 0 ? (
                      <p className="auth-description">Siz entek haryt ýerleşdirmediňiz.</p>
                    ) : (
                      sellerProducts.filter((item) => item.sellerId === user?.id).map((product) => (
                        <div key={product.id} className="my-product-row" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, marginBottom: 10, border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, flexWrap: 'wrap' }}>
                          <div className="my-product-thumb" style={{ width: 52, height: 52, flexShrink: 0, display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: 10, background: 'rgba(255,255,255,.08)' }}>
                            {product.image ? (
                              <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : product.icon}
                          </div>
                          <div className="my-product-info" style={{ flex: '1 1 120px', minWidth: 0 }}>
                            <strong>{product.name}</strong>
                            <small>{product.price} TMT · {product.status === 'active' ? 'Çap edildi' : 'Barlagda'}</small>
                          </div>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => startEditProduct(product)}
                          >
                            Üýtget
                          </button>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Poz
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div id="my-orders-section" className="my-products" style={{ marginTop: 24, textAlign: 'left', scrollMarginTop: 24 }}>
                    <h3 style={{ marginBottom: 12 }}>Meniň sargytlarym {unreadTotal > 0 && <span style={{ marginLeft: 8, display: 'inline-block', padding: '2px 9px', borderRadius: 20, background: '#e5484d', color: '#fff', fontSize: 12 }}>{unreadTotal}</span>}</h3>
                    {notifications.length > 0 && <div style={{ marginBottom: 14, padding: 10, borderRadius: 12, background: 'rgba(255,255,255,.045)' }}><strong>🔔 Täze bildirişler</strong>{notifications.filter((item) => !item.read_at).slice(0, 5).map((item) => <div key={item.id} style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}><strong style={{ fontSize: 13 }}>{item.title}</strong><small style={{ display: 'block', opacity: .75 }}>{item.body}</small><button type="button" className="secondary-button" style={{ marginTop: 5 }} onClick={() => { const order = orders.find((row) => row.id === item.order_id); if (order) openOrderChat(order) }}>Sargydy aç</button></div>)}</div>}
                    {orderMessage && <p className="auth-error">{orderMessage}</p>}
                    {ordersLoading ? (
                      <p className="auth-description">Sargytlar ýüklenýär...</p>
                    ) : orders.filter((order) => order.buyer_id === user?.id).length === 0 ? (
                      <p className="auth-description">Siz entek sargyt etmediňiz.</p>
                    ) : orders.filter((order) => order.buyer_id === user?.id).map((order) => (
                      <div key={order.id} className="my-product-row" style={{ padding: 12, marginBottom: 10, border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }}>
                        <strong>{order.product_name}</strong>
                        <small style={{ display: 'block', opacity: .7 }}>{order.price} {order.currency} · {({ pending: 'Satyjynyň jogabyna garaşylýar', accepted: 'Satyjy kabul etdi', rejected: 'Satyjy ret etdi', awaiting_confirmation: 'Siziň tassyklamagyňyza garaşylýar', disputed: 'Goldawa ýüz tutuldy', completed: 'Tamamlandy', cancelled: 'Bes edildi' })[order.status] || order.status}</small>
                        {order.status === 'rejected' && <small className="order-settlement-note refunded">✓ Töleg balansyňyza yzyna gaýtaryldy.</small>}
                        {order.status === 'completed' && <small className="order-settlement-note paid">✓ Töleg satyja geçirildi.</small>}
                        {unreadForOrder(order.id) > 0 && <span style={{ display: 'inline-block', marginTop: 6, padding: '3px 9px', borderRadius: 20, background: '#e5484d', color: '#fff', fontSize: 12 }}>{unreadForOrder(order.id)} okalmadyk habar</span>}
                        {order.status === 'awaiting_confirmation' && <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: 'rgba(255,180,0,.1)' }}><strong>Barlaň we 3 sagadyň dowamynda jogap beriň.</strong><p style={{ margin: '5px 0', fontSize: 13 }}>Haryt dogry bolsa tassyklaň. Mesele bar bolsa jedel açyň we goldaw gullugyna ýüz tutuň.</p>{order.confirmation_deadline && <small style={{ display: 'block', opacity: .75, marginBottom: 8 }}>Jogap möhleti: {formatAshgabatDateTime(order.confirmation_deadline)}</small>}<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" className="primary-button" onClick={() => updateOrderStatus(order, 'completed')}>✓ Sargydy tassykla</button><button type="button" className="secondary-button" onClick={() => openSupport(order, 'buyer')}>🎧 Goldaw bilen habarlaş</button></div></div>}
                        {order.status === 'completed' && (
                          sellerReviews.some((review) => review.order_id === order.id) ? (
                            <div style={{ marginTop: 9, padding: 10, borderRadius: 10, background: 'rgba(40,190,120,.09)' }}><strong style={{ color: '#f5c451' }}>★ {sellerReviews.find((review) => review.order_id === order.id).rating}/5</strong><p style={{ margin: '4px 0 0', fontSize: 13 }}>Siz bu satyja baha berdiňiz.</p></div>
                          ) : (
                            <div style={{ marginTop: 9, padding: 10, borderRadius: 10, background: 'rgba(255,255,255,.045)' }}>
                              <strong>Satyja baha beriň</strong>
                              <div style={{ display: 'flex', gap: 5, margin: '8px 0' }}>{[1,2,3,4,5].map((star) => <button key={star} type="button" aria-label={`${star} ýyldyz`} onClick={() => setReviewRatings((current) => ({ ...current, [order.id]: star }))} style={{ border: 0, background: 'transparent', color: star <= Number(reviewRatings[order.id] || 5) ? '#f5c451' : '#777', fontSize: 25, cursor: 'pointer', padding: 0 }}>★</button>)}</div>
                              <textarea value={reviewComments[order.id] || ''} onChange={(event) => setReviewComments((current) => ({ ...current, [order.id]: event.target.value }))} placeholder="Satyjy we söwda barada pikiriňizi ýazyň..." rows={3} maxLength={1000} style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8 }} />
                              <button type="button" className="primary-button" disabled={reviewSubmitting === order.id} onClick={() => submitSellerReview(order)}>{reviewSubmitting === order.id ? 'Iberilýär...' : '★ Teswiri iber'}</button>
                            </div>
                          )
                        )}
                        <button type="button" className="secondary-button" style={{ marginTop: 8 }} onClick={() => openOrderChat(order)}>💬 Satyjy bilen habarlaş {unreadForOrder(order.id) > 0 ? `(${unreadForOrder(order.id)})` : ''}</button>
                      </div>
                    ))}
                  </div>

                  <div className="my-products" style={{ marginTop: 24, textAlign: 'left' }}>
                    <h3 style={{ marginBottom: 12 }}>Meniň harytlaryma gelen sargytlar</h3>
                    {orders.filter((order) => order.seller_id === user?.id).length === 0 ? (
                      <p className="auth-description">Harytlaryňyza entek sargyt gelmedi.</p>
                    ) : orders.filter((order) => order.seller_id === user?.id).map((order) => (
                      <div key={order.id} className="my-product-row" style={{ padding: 12, marginBottom: 10, border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }}>
                        <strong>{order.product_name}</strong>
                        <small style={{ display: 'block', opacity: .7 }}>{order.price} {order.currency} · {({ pending: 'Täze sargyt', accepted: 'Kabul edildi', rejected: 'Ret edildi', awaiting_confirmation: 'Alyjynyň tassyklamagyna garaşýar', disputed: 'Goldawa ýüz tutuldy', completed: 'Tamamlandy', cancelled: 'Bes edildi' })[order.status] || order.status}</small>
                        {order.status === 'awaiting_confirmation' && <small className="order-settlement-note pending-payout">Töleg alyjy tassyklandan soň balansyňyza geçiriler.</small>}
                        {order.status === 'completed' && <small className="order-settlement-note paid">✓ {Number(order.price).toFixed(2)} TMT balansyňyza geçirildi.</small>}
                        {unreadForOrder(order.id) > 0 && <span style={{ display: 'inline-block', marginTop: 6, padding: '3px 9px', borderRadius: 20, background: '#e5484d', color: '#fff', fontSize: 12 }}>{unreadForOrder(order.id)} okalmadyk habar</span>}
                        <small style={{ display: 'block', opacity: .65 }}>Sargyt ID: {order.id}</small>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                          {order.status === 'pending' && <>
                            <button type="button" className="primary-button" disabled={orderActionLoading === order.id} onClick={() => updateOrderStatus(order, 'accepted')}>✓ Kabul etmek</button>
                            <button type="button" className="secondary-button" disabled={orderActionLoading === order.id} onClick={() => updateOrderStatus(order, 'rejected')}>✕ Ret etmek</button>
                          </>}
                          {order.status === 'accepted' && <button type="button" className="primary-button" disabled={orderActionLoading === order.id} onClick={() => updateOrderStatus(order, 'awaiting_confirmation')}>✓ Ýerine ýetirildi</button>}
                          <button type="button" className="secondary-button" onClick={() => openOrderChat(order)}>💬 Alyjy bilen çat {unreadForOrder(order.id) > 0 ? `(${unreadForOrder(order.id)})` : ''}</button>
                          <button type="button" className="secondary-button" onClick={() => openSupport(order, 'seller')}>🎧 Goldaw</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    className="primary-button auth-submit"
                    onClick={() => setAuthMode(null)}
                  >
                    Ýap
                  </button>
                </>
              ) : (
                <>
                  <div className="auth-icon">
                    {authMode === 'register' ? '🚀' : '👋'}
                  </div>

                  <h2>
                    {authMode === 'register'
                      ? 'GuArKa-a goşul!'
                      : 'Hoş geldiňiz!'}
                  </h2>

                  <p className="auth-description">
                    {authMode === 'register'
                      ? 'Täze hasabyňyzy dörediň.'
                      : 'Hasabyňyza giriň.'}
                  </p>

                  <form onSubmit={handleAuth}>
                    {authMode === 'register' && (
                      <label className="auth-field">
                        Ulanyjy ady

                        <input
                          type="text"
                          placeholder="Adyňyzy giriziň"
                          value={displayName}
                          onChange={(event) => setDisplayName(event.target.value)}
                          required
                        />
                      </label>
                    )}

                    <label className="auth-field">
                      Telefon belgisi

                      <TurkmenPhoneField value={phone} onChange={setPhone} />
                    </label>

                    <label className="auth-field">
                      {siteLanguage === 'ru' ? 'Пароль' : 'Açar söz'}

                      <div className="password-input-wrap">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder={siteLanguage === 'ru' ? 'Не менее 6 символов' : 'Iň azyndan 6 belgi'}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          minLength={6}
                          autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                          required
                        />
                        <button
                          type="button"
                          className="password-visibility-toggle"
                          onClick={() => setShowPassword((visible) => !visible)}
                          aria-label={showPassword
                            ? (siteLanguage === 'ru' ? 'Скрыть пароль' : 'Açar sözi gizle')
                            : (siteLanguage === 'ru' ? 'Показать пароль' : 'Açar sözi görkez')}
                          title={showPassword
                            ? (siteLanguage === 'ru' ? 'Скрыть пароль' : 'Açar sözi gizle')
                            : (siteLanguage === 'ru' ? 'Показать пароль' : 'Açar sözi görkez')}
                        >
                          {showPassword ? '🙈' : '👁'}
                        </button>
                      </div>
                    </label>

                    {authMode === 'register' && (
                      <label className="auth-field">
                        {siteLanguage === 'ru' ? 'Повторите пароль' : 'Açar sözi gaýtadan giriziň'}

                        <div className="password-input-wrap">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder={siteLanguage === 'ru' ? 'Повторите пароль' : 'Açar sözi ýene giriziň'}
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            minLength={6}
                            autoComplete="new-password"
                            required
                          />
                          <button
                            type="button"
                            className="password-visibility-toggle"
                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                            aria-label={showConfirmPassword
                              ? (siteLanguage === 'ru' ? 'Скрыть повторный пароль' : 'Gaýtalanýan açar sözi gizle')
                              : (siteLanguage === 'ru' ? 'Показать повторный пароль' : 'Gaýtalanýan açar sözi görkez')}
                            title={showConfirmPassword
                              ? (siteLanguage === 'ru' ? 'Скрыть пароль' : 'Açar sözi gizle')
                              : (siteLanguage === 'ru' ? 'Показать пароль' : 'Açar sözi görkez')}
                          >
                            {showConfirmPassword ? '🙈' : '👁'}
                          </button>
                        </div>
                      </label>
                    )}

                    {authError && (
                      <p className="auth-error">{authError}</p>
                    )}

                    <button
                      type="submit"
                      className="primary-button auth-submit"
                      disabled={authLoading}
                    >
                      {authLoading ? 'Garaşyň...' : authMode === 'register' ? 'Hasap döret' : 'Giriş'}
                    </button>
                  </form>

                  {authMode === 'login' && (
                    <button
                      type="button"
                      className="auth-forgot-link"
                      onClick={() => { setPasswordRecoveryOpen(true); setAuthError('') }}
                    >
                      Açar sözüňizi unutdyňyzmy? Goldawa ýazyň
                    </button>
                  )}

                  <p className="auth-switch">
                    {authMode === 'register'
                      ? 'Hasabyňyz barmy?'
                      : 'Täze ulanyjy?'}

                    <button
                      type="button"
                      onClick={() => {
                        setAuthError('')
                        setConfirmPassword('')
                        setShowPassword(false)
                        setShowConfirmPassword(false)
                        setAuthMode(
                          authMode === 'register' ? 'login' : 'register'
                        )
                      }}
                    >
                      {authMode === 'register'
                        ? ' Giriş'
                        : ' Agza bol'}
                    </button>
                  </p>
                </>
              )}
            </div>
          </div>
        )}


      {purchaseSuccessOpen && (
        <div
          className="modal-overlay purchase-success-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="purchase-success-title"
          onClick={() => setPurchaseSuccessOpen(false)}
        >
          <section className="purchase-success-modal" onClick={(event) => event.stopPropagation()}>
            <div className="purchase-success-icon" aria-hidden="true">✓</div>
            <h2 id="purchase-success-title">Sargydyňyz üstünlikli döredildi!</h2>
            <p>
              {purchaseSuccessProduct
                ? <><strong>{purchaseSuccessProduct}</strong> — sargydyňyz satyja iberildi.</>
                : 'Sargydyňyz satyja iberildi.'}
              {' '}Sargytlaryňyzy şahsy kabinetiňizde görüp, satyjy bilen habarlaşyp bilersiňiz.
            </p>
            <button
              type="button"
              className="primary-button purchase-success-open-order"
              onClick={() => {
                setPurchaseSuccessOpen(false)
                setOrderMessage('')
                setScrollToMyOrders(true)
                setAuthMode('account')
              }}
            >
              📦 Sargytlaryma geç
            </button>
            <button
              type="button"
              className="secondary-button purchase-success-later"
              onClick={() => setPurchaseSuccessOpen(false)}
            >
              Soňrak
            </button>
          </section>
        </div>
      )}

      {passwordRecoveryOpen && (
        <PasswordRecoveryDialog
          initialPhone={phone}
          onClose={() => setPasswordRecoveryOpen(false)}
        />
      )}

      {supportOpen && user && (
        <SupportCenter
          user={user}
          isOperator={Boolean(user.isSupportOperator || user.isAdmin)}
          initialOrder={supportInitialOrder}
          initialType={supportInitialType}
          initialTopic={supportInitialTopic}
          onClose={() => { setSupportOpen(false); setSupportInitialOrder(null); setSupportInitialTopic('') }}
        />
      )}

      <MobileBottomNav
        unreadTotal={unreadTotal}
        onHome={() => {
          if (isInfoPage) window.location.assign(publicHomePath)
          else document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' })
        }}
        onSearch={() => {
          if (isInfoPage) navigateToProducts()
          else {
            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
            document.getElementById('catalog-search')?.focus()
          }
        }}
        onOrders={() => setAuthMode(user ? 'account' : 'login')}
        onSupport={() => openSupport(null, 'buyer')}
        onProfile={() => setAuthMode(user ? 'account' : 'login')}
      />

<footer>
        <a className="logo" href={publicHomePath}>
          GuAr<span>Ka</span>
        </a>

        <p>© 2026 GuArKa. Ähli hukuklar goralan.</p>
        <nav className="footer-resource-links" aria-label="Maglumat sahypalary">
          <a href={appRoutePrefix + '/sellers'}>Satyjylar üçin</a>
          <a href={appRoutePrefix + '/seller-faq'}>Sorag-jogap</a>
          <a href={appRoutePrefix + '/seller-rules'}>Satyjy düzgünleri</a>
          <a href={appRoutePrefix + '/refunds'}>Gaýtarymlar</a>
          <a href={appRoutePrefix + '/platform-rules'}>Umumy düzgünler</a>
          <a href={appRoutePrefix + '/contacts'}>Habarlaşmak</a>
        </nav>
      </footer>
    </div>
  )
}

export default App
