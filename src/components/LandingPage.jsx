import React from 'react';
import styles from '../styles/LandingPage.module.css';

const features = [
  {
    title: 'Secure Records',
    description: 'Safely store and access your medical history, prescriptions, and test results anytime, anywhere.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    )
  },
  {
    title: 'Effortless Appointments',
    description: 'Book, reschedule, and receive reminders for your doctor appointments with a few simple clicks.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h8m-8 4h8m-11 0a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2z" />
    )
  },
  {
    title: '24/7 Access',
    description: 'Your health data is always accessible, ensuring you have the information you need, when you need it.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    )
  }
];

function LandingPage() {

  return (
    <div className={styles.bodyContainer}>
      {/* Header */}
      {/* <header className={styles.header}>
        <nav className={`${styles.nav} ${styles.container}`}>
          <div className="flex items-center">
            <a href="#" className={styles.logo}>MedVault</a>
          </div>
          <div>
            <button className={styles.loginBtn} onClick={() => window.location.href="/login"}>Login</button>
          </div>
        </nav>
      </header> */}

      {/* Main Content */}
      <main className={styles.mainContent}>
        <section className={`${styles.heroSection} ${styles.container}`}>
          <h1 className={styles.heroTitle}>Secure and Seamless Health Management.</h1>
          <p className={styles.heroSubtitle}>
            All your health records and appointments in one place. Securely manage your medical history and book doctor visits effortlessly.
          </p>
          <button className={styles.loginBtn} onClick={() => window.location.href="/login"}>Access MedVault Now</button>
        </section>

        <section className={`${styles.featuresSection} ${styles.container} px-6 max-w-5xl`}>
          <h2 className={styles.sectionTitle}>Empowering Your Health Journey</h2>
          <div className={styles.featuresGrid}>
            {features.map((feature, index) => (
              <div key={index} className={styles.featureCard}>
                <div className={styles.featureIconWrapper}>
                  <svg className={styles.featureIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    {feature.icon}
                  </svg>
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} px-6`}>
          <p className={styles.footerText}>&copy; 2024 MedVault. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
