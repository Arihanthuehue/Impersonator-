import React from 'react';

export default function PhoneSimulator({ parsedArticle, category, language }) {
  if (!parsedArticle) {
    return (
      <div className="phone-mockup-placeholder glass-card">
        <div className="phone-screen-empty">
          <div className="empty-state-phone">
            <div className="empty-phone-icon">📱</div>
            <h3>Aaj Tak Broadcast Deck</h3>
            <p>Enter a topic and click "Generate" to visualize your news story live in a mobile-scrolling layout grid.</p>
          </div>
        </div>
      </div>
    );
  }

  const { titleSegment, subtitleSegment, leadParagraph, sections } = parsedArticle;

  // Format the text to dynamically color/highlight bold drop phrases
  const formatBoldDrops = (text) => {
    if (!text) return "";
    
    // Convert **bold** markdown to <strong> elements with specific styling
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="bold-drop">{part}</strong>;
      }
      return part;
    });
  };

  // Get a category-themed banner image / icon representation
  const getCategoryTheme = () => {
    switch (category) {
      case 'Business / Utility':
        return {
          bg: 'linear-gradient(135deg, #111 0%, #E30613 100%)',
          label: 'BUSINESS EXCLUSIVE',
          color: '#E30613',
          icon: '📊'
        };
      case 'AI / Tech':
        return {
          bg: 'linear-gradient(135deg, #0f172a 0%, #3b82f6 100%)',
          label: 'AI & TECH RUSH',
          color: '#3b82f6',
          icon: '🤖'
        };
      case 'Crime':
        return {
          bg: 'linear-gradient(135deg, #09090b 0%, #ef4444 100%)',
          label: 'CRIME FILE',
          color: '#ef4444',
          icon: '🚨'
        };
      case 'Elections / Politics':
        return {
          bg: 'linear-gradient(135deg, #1c1917 0%, #f97316 100%)',
          label: 'POLITICAL CHESS',
          color: '#f97316',
          icon: '🗳️'
        };
      case 'Defence':
        return {
          bg: 'linear-gradient(135deg, #14532d 0%, #166534 100%)',
          label: 'DEFENCE SHIELD',
          color: '#22c55e',
          icon: '🛡️'
        };
      case 'Agriculture':
        return {
          bg: 'linear-gradient(135deg, #0f2d1e 0%, #84cc16 100%)',
          label: 'AGRI WISH',
          color: '#84cc16',
          icon: '🌾'
        };
      default:
        return {
          bg: 'linear-gradient(135deg, #180828 0%, #a855f7 100%)',
          label: 'AAJ TAK SPOTLIGHT',
          color: '#a855f7',
          icon: '🔍'
        };
    }
  };

  const theme = getCategoryTheme();

  return (
    <div className="phone-mockup-wrapper animate-fade-in">
      <div className="phone-device">
        <div className="phone-speaker"></div>
        <div className="phone-camera"></div>
        <div className="phone-screen">
          
          {/* iOS Status Bar */}
          <div className="phone-status-bar">
            <span className="status-time">14:00</span>
            <div className="status-icons">
              <span className="network-signal">📶</span>
              <span className="battery-icon">🔋 98%</span>
            </div>
          </div>

          {/* Aaj Tak Digital Premium Header */}
          <div className="phone-app-header">
            <div className="app-logo">
              <span className="logo-red-box">आज</span>
              <span className="logo-white-box">तक</span>
            </div>
            <div className="app-header-controls">
              <span className="live-badge-glow">LIVE</span>
              <span className="burger-menu">☰</span>
            </div>
          </div>

          {parsedArticle.isFallbackQuota && (
            <div className="quota-warning-banner">
              ⚠️ Quota Exceeded (429) — Offline Simulation Mode
            </div>
          )}

          {/* Main Scrollable News Grid Feed */}
          <div className="phone-scroll-feed">
            
            {/* Category Tag & Time */}
            <div className="feed-meta-row">
              <span className="category-pill" style={{ backgroundColor: theme.color }}>
                {theme.icon} {theme.label}
              </span>
              <span className="publish-time">2 मिनट पहले</span>
            </div>

            {/* Split Headline Formula */}
            <div className="split-headline-container">
              <h1 className="split-headline-main">
                {titleSegment}
              </h1>
              {subtitleSegment && (
                <h2 className="split-headline-sub">
                  {subtitleSegment}
                </h2>
              )}
            </div>

            {/* Author Attribution Frame */}
            <div className="author-bar">
              <div className="author-avatar">✍️</div>
              <div className="author-info">
                <span className="author-name">Aaj Tak Digital Desk</span>
                <span className="author-title">AI Senior Staff Writer</span>
              </div>
            </div>

            {/* Grand Canvas Hero Section */}
            <div className="grand-canvas-hero" style={{ background: theme.bg }}>
              <div className="hero-dark-overlay"></div>
              <div className="hero-floating-badge">EXCLUSIVE BROADCAST</div>
              <div className="hero-headline-overlay">{titleSegment}</div>
            </div>

            {/* The Grand Canvas Lead (Opening Paragraph) */}
            {leadParagraph && (
              <div className="grand-canvas-lead" style={{ '--theme-color': theme.color }}>
                <p>{formatBoldDrops(leadParagraph)}</p>
              </div>
            )}

            {/* Mobile-Scrolling Grid Compartments */}
            <div className="article-body-scroller">
              {sections.map((section, idx) => (
                <div key={idx} className="news-segment-compartment">
                  {section.subheading && (
                    <h3 className="active-subheading-teaser">
                      {formatBoldDrops(section.subheading)}
                    </h3>
                  )}
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="micro-capsule-paragraph">
                      {formatBoldDrops(p)}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            {/* Category-Specific Visual Closures & Disclaimers */}
            <div className="category-closure-box">
              {category === 'Business / Utility' && (
                <div className="closure-card business-disclaimer">
                  <div className="closure-badge">⚠️ MARKET RISK WARNING</div>
                  <p><strong>डिस्क्लेमर:</strong> म्यूचुअल फंड और शेयर बाजार निवेश जोखिमों के अधीन हैं। ऊपर दी गई जानकारी सूत्रों और एक्सपर्ट्स के दावों पर आधारित है। किसी भी वित्तीय फैसले से पहले अपने सर्टिफाइड सलाहकार से परामर्श जरूर लें।</p>
                </div>
              )}

              {category === 'AI / Tech' && (
                <div className="closure-card tech-safety">
                  <div className="closure-badge">🛡️ DIGITAL SHIELD ACTION</div>
                  <p><strong>सुरक्षा सलाह:</strong> एआई टूल्स और ऑटोमेशन के इस दौर में अपनी डिजिटल सिक्योरिटी मजबूत रखें। किसी भी संदिग्ध लिंक पर क्लिक न करें, मजबूत टू-फैक्टर ऑथेंटिकेशन (2FA) लागू करें और अपने क्रेडेंशियल्स सुरक्षित रखें।</p>
                </div>
              )}

              {category === 'Crime' && (
                <div className="closure-card crime-alert">
                  <div className="closure-badge">🔍 INVESTIGATION TRACK</div>
                  <p><strong>केस डायरी:</strong> सुरक्षा एजेंसियों ने डिजिटल फुटप्रिंट्स और आईपी लोकेशन ट्रेस कर लिया है। एक्सपर्ट्स का दावा है कि जालसाजों का सिंडिकेट सीमा पार से चल रहा है। सावधान रहें और साइबर फ्रॉड की शिकायत तुरंत <strong>1930</strong> पर दर्ज कराएं।</p>
                </div>
              )}

              {category === 'Defence' && (
                <div className="closure-card defence-report">
                  <div className="closure-badge">💥 WAR ROOM SUMMARY</div>
                  <p><strong>रणनीतिक ताकत:</strong> इस स्वदेशी परीक्षण ने भारत की मारक क्षमता को कई गुना बढ़ा दिया है। रिपोर्ट्स के अनुसार, यह पूरी तरह से आत्मनिर्भर भारत की ओर एक ऐतिहासिक सैन्य छलांग है जो विरोधियों को कड़ा संदेश देती है।</p>
                </div>
              )}

              {category === 'Elections / Politics' && (
                <div className="closure-card politics-math">
                  <div className="closure-badge">♟️ REGIONAL EQUATION</div>
                  <p><strong>चुनावी समीकरण:</strong> सूत्रों के मुताबिक, बागी गुटों और क्षेत्रीय समीकरणों को साधने के लिए परदे के पीछे से गोटियां फिट की जा रही हैं। यह राजनीतिक शतरंज आने वाले हफ्तों में एक नए गठबंधन को जन्म दे सकता है।</p>
                </div>
              )}

              {category === 'Agriculture' && (
                <div className="closure-card agriculture-guide">
                  <div className="closure-badge">🌱 KRISHI WELFARE UTILITY</div>
                  <p><strong>किसान गाइड:</strong> किसान कल्याण योजना के तहत अपनी डेटा विसंगतियों को दूर करने के लिए आज ही पीएम-किसान पोर्टल पर ई-केवाईसी अपडेट करें, या अपने नजदीकी सीएससी केंद्र पर जाकर बायोमेट्रिक सत्यापन पूरा करें।</p>
                </div>
              )}

              {category === 'Information' && (
                <div className="closure-card info-facts">
                  <div className="closure-badge">💡 MYTH VS FACT</div>
                  <div className="comparison-table">
                    <div className="table-row head">
                      <div>पुराना भ्रम</div>
                      <div>सच्चा सच</div>
                    </div>
                    <div className="table-row">
                      <div className="myth">मान्यताएं पुरानी हैं...</div>
                      <div className="fact">रिसर्च ने साबित किया...</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Social Share Mock Component */}
            <div className="phone-share-deck">
              <button className="share-icon-btn">💬 1.2K</button>
              <button className="share-icon-btn">🔗 शेयर करें</button>
              <button className="share-icon-btn">🔖 सेव</button>
            </div>
            
            <div className="phone-bottom-padding"></div>
          </div>
          
        </div>
        <div className="phone-home-indicator"></div>
      </div>
    </div>
  );
}
