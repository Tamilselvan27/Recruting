import React, { useState, useEffect } from "react";
import { Button, makeStyles, shorthands } from "@fluentui/react-components";
import {
  Shield24Regular,
  Eye24Regular,
  LockClosed24Regular,
  Person24Regular,
  Mail24Regular,
  Document24Regular,
  Cookies24Regular,
  Settings24Regular,
  ContactCard24Regular,
} from "@fluentui/react-icons";

const useStyles = makeStyles({
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8f9fa",
  },
  header: {
    background: `url("/home-banner.jpg")`,
    backgroundPosition: "20% 30%",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  headerContent: {
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.padding("16px", "24px"),
  },
  logoSection: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
  },
  companyLogo: {
    width: "120px",
    height: "40px",
    objectFit: "contain",
  },
  companyName: {
    fontSize: "24px",
    fontWeight: "600",
    color: "#ffffff",
  },
  companyWebsite: {
    fontSize: "14px",
    color: "#0066cc",
    textDecoration: "none",
    ":hover": {
      textDecoration: "underline",
    },
  },
  mainContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    ...shorthands.padding("24px"),
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    ...shorthands.gap("24px"),
    "@media (max-width: 968px)": {
      gridTemplateColumns: "1fr",
    },
  },
  contentSection: {
    backgroundColor: "#ffffff",
    ...shorthands.borderRadius("8px"),
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    ...shorthands.padding("32px"),
  },
  sidebar: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("20px"),
    position: "sticky",
    top: "100px",
    height: "fit-content",
  },
  sidebarCard: {
    backgroundColor: "#ffffff",
    ...shorthands.borderRadius("8px"),
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    ...shorthands.padding("24px"),
  },
  pageHeader: {
    ...shorthands.borderBottom("1px", "solid", "#e9ecef"),
    ...shorthands.padding("0", "0", "24px", "0"),
    ...shorthands.margin("0", "0", "24px", "0"),
  },
  pageTitle: {
    fontSize: "28px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "12px", "0"),
  },
  lastUpdated: {
    fontSize: "14px",
    color: "#6c757d",
    ...shorthands.margin("8px", "0", "0", "0"),
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "16px", "0"),
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
  },
  sectionContent: {
    color: "#495057",
    lineHeight: "1.6",
  },
  section: {
    ...shorthands.margin("0", "0", "32px", "0"),
  },
  bulletList: {
    ...shorthands.margin("16px", "0"),
    ...shorthands.padding("0", "0", "0", "20px"),
    "& li": {
      ...shorthands.margin("0", "0", "8px", "0"),
      color: "#495057",
      lineHeight: "1.6",
    },
  },
  tocItem: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    ...shorthands.padding("8px", "12px"),
    ...shorthands.borderRadius("6px"),
    cursor: "pointer",
    fontSize: "14px",
    color: "#6c757d",
    textDecoration: "none",
    transition: "all 0.2s",
    ":hover": {
      backgroundColor: "#f0f7ff",
      color: "#0066cc",
    },
  },
  tocItemActive: {
    backgroundColor: "#e3f2fd",
    color: "#0066cc",
    fontWeight: "500",
  },
  tocTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "16px", "0"),
  },
  contactCard: {
    backgroundColor: "#f8f9fa",
    ...shorthands.border("1px", "solid", "#e9ecef"),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("16px"),
    ...shorthands.margin("16px", "0"),
  },
  contactTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#212529",
    ...shorthands.margin("0", "0", "8px", "0"),
  },
  strongText: {
    fontWeight: "600",
    color: "#212529",
  },
  linkText: {
    color: "#0066cc",
    textDecoration: "none",
    ":hover": {
      textDecoration: "underline",
    },
  },
  companyAvatar: {
    width: "56px",
    height: "56px",
    objectFit: "contain",
  },
});

const sections = [
  { id: "introduction", label: "Introduction", icon: <Document24Regular /> },
  {
    id: "info-we-collect",
    label: "Information We Collect",
    icon: <Person24Regular />,
  },
  {
    id: "how-we-use",
    label: "How We Use Your Information",
    icon: <Settings24Regular />,
  },
  {
    id: "how-we-share",
    label: "How We Share Your Information",
    icon: <Shield24Regular />,
  },
  {
    id: "data-security",
    label: "Data Security",
    icon: <LockClosed24Regular />,
  },
  { id: "data-retention", label: "Data Retention", icon: <Eye24Regular /> },
  { id: "your-rights", label: "Your Rights", icon: <Person24Regular /> },
  { id: "cookie-policy", label: "Cookie Policy", icon: <Cookies24Regular /> },
  { id: "changes", label: "Changes to Policy", icon: <Document24Regular /> },
  { id: "contact", label: "Contact Us", icon: <ContactCard24Regular /> },
];

const PrivacyPolicy: React.FC = () => {
  const styles = useStyles();
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 1] }
    );

    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logoSection}>
            <img className={styles.companyAvatar} src="/quadralogo.png" />
            <a
              href="https://www.quadrasystems.net"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.companyWebsite}
            >
              <div className={styles.companyName}>
                Quadrasystems.net India Pvt. Ltd.
              </div>
            </a>
          </div>
        </div>
      </div>

      <div className={styles.mainContent}>
        {/* Main Content */}
        <div className={styles.contentSection}>
          {/* Page Header */}
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>Privacy Policy</h1>
            <div className={styles.lastUpdated}>
              Last Updated: July 17, 2025
            </div>
          </div>

          {/* Introduction */}
          <div id="introduction" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Document24Regular />
              Introduction
            </h2>
            <div className={styles.sectionContent}>
              <p>
                Quadrasystems.net India Private Limited ("us", "we", or "our")
                operates the www.quadrasystems.net website and related services.
              </p>
              <p style={{ marginTop: "16px" }}>
                We use your data to provide and improve our services. By using
                our website and services, you agree to the collection and use of
                information in accordance with this policy.
              </p>
            </div>
          </div>

          {/* Information We Collect */}
          <div id="info-we-collect" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Person24Regular />
              1. Information We Collect
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We collect information to provide and improve our services and
                to communicate with you.
              </p>

              <div style={{ marginTop: "20px" }}>
                <h4 className={styles.strongText}>
                  Information You Provide to Us:
                </h4>
                <p style={{ marginTop: "8px" }}>
                  When you fill out a contact form, subscribe to our newsletter,
                  or register for an event, you may provide us with personal
                  information, including:
                </p>
                <ul className={styles.bulletList}>
                  <li>Name</li>
                  <li>Work Email Address</li>
                  <li>Company Name</li>
                  <li>Phone Number</li>
                </ul>
              </div>

              <div style={{ marginTop: "20px" }}>
                <h4 className={styles.strongText}>
                  Information We Collect Automatically:
                </h4>
                <p style={{ marginTop: "8px" }}>
                  As you navigate our website, we may collect certain
                  information automatically from your device:
                </p>
                <ul className={styles.bulletList}>
                  <li>IP Address, Browser Type, and Operating System</li>
                  <li>
                    Usage Data (such as pages visited, time spent on pages, and
                    links clicked)
                  </li>
                </ul>
                <p style={{ marginTop: "8px" }}>
                  This information is collected using cookies and similar
                  tracking technologies.
                </p>
              </div>
            </div>
          </div>

          {/* How We Use Your Information */}
          <div id="how-we-use" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Settings24Regular />
              2. How We Use Your Information
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We use the information we collect for the following business
                purposes:
              </p>
              <ul className={styles.bulletList}>
                <li>To respond to your inquiries and fulfill your requests</li>
                <li>
                  To send you our newsletter and other marketing communications
                  that may be of interest to you (you may opt out at any time)
                </li>
                <li>
                  To analyze website traffic and user behavior to improve our
                  website and services
                </li>
                <li>To maintain the security and integrity of our website</li>
                <li>To comply with our legal and regulatory obligations</li>
              </ul>
            </div>
          </div>

          {/* How We Share Your Information */}
          <div id="how-we-share" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Shield24Regular />
              3. How We Share Your Information
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We do not sell, trade, or rent your personal information to
                third parties. We may share your information in the following
                limited circumstances:
              </p>
              <ul className={styles.bulletList}>
                <li>With your explicit consent</li>
                <li>
                  To comply with legal obligations or valid legal processes
                </li>
                <li>To protect and defend our rights or property</li>
                <li>
                  To prevent or investigate possible wrongdoing in connection
                  with our services
                </li>
                <li>To protect the personal safety of users or the public</li>
              </ul>
            </div>
          </div>

          {/* Data Security */}
          <div id="data-security" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <LockClosed24Regular />
              4. Data Security
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We implement appropriate technical and organizational security
                measures to protect your personal information against
                unauthorized access, alteration, disclosure, or destruction.
              </p>
              <p style={{ marginTop: "16px" }}>
                However, please remember that no method of transmission over the
                Internet or method of electronic storage is 100% secure. While
                we strive to use commercially acceptable means to protect your
                personal information, we cannot guarantee its absolute security.
              </p>
            </div>
          </div>

          {/* Data Retention */}
          <div id="data-retention" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Eye24Regular />
              5. Data Retention
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We will retain your personal information only for as long as is
                necessary to fulfill the purposes for which we collected it,
                including for the purposes of satisfying any legal, accounting,
                or reporting requirements.
              </p>
            </div>
          </div>

          {/* Your Rights */}
          <div id="your-rights" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Person24Regular />
              6. Your Data Protection Rights
            </h2>
            <div className={styles.sectionContent}>
              <p>
                In accordance with India's Digital Personal Data Protection Act
                (DPDPA) and global best practices, you have the following rights
                regarding your personal information:
              </p>
              <ul className={styles.bulletList}>
                <li>
                  <span className={styles.strongText}>
                    The Right to Access:
                  </span>{" "}
                  You have the right to request copies of your personal data
                </li>
                <li>
                  <span className={styles.strongText}>
                    The Right to Rectification:
                  </span>{" "}
                  You have the right to request that we correct any information
                  you believe is inaccurate
                </li>
                <li>
                  <span className={styles.strongText}>
                    The Right to Erasure:
                  </span>{" "}
                  You have the right to request that we erase your personal
                  data, under certain conditions
                </li>
                <li>
                  <span className={styles.strongText}>
                    The Right to Restrict Processing:
                  </span>{" "}
                  You have the right to request that we restrict the processing
                  of your personal data
                </li>
              </ul>
              <p style={{ marginTop: "16px" }}>
                To exercise any of these rights, please contact us at{" "}
                <a
                  href="mailto:privacy@quadrasystems.net"
                  className={styles.linkText}
                >
                  privacy@quadrasystems.net
                </a>
              </p>
            </div>
          </div>

          {/* Cookie Policy */}
          <div id="cookie-policy" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Cookies24Regular />
              7. Cookie Policy
            </h2>
            <div className={styles.sectionContent}>
              <p>
                Our website uses cookies to enhance your experience. Cookies are
                small data files stored on your device. We use the following
                types:
              </p>
              <ul className={styles.bulletList}>
                <li>
                  <span className={styles.strongText}>Essential Cookies:</span>{" "}
                  Necessary for the website to function properly
                </li>
                <li>
                  <span className={styles.strongText}>Analytics Cookies:</span>{" "}
                  Help us understand how visitors interact with our website
                </li>
                <li>
                  <span className={styles.strongText}>Marketing Cookies:</span>{" "}
                  Used to track visitors across websites to display relevant ads
                </li>
              </ul>
              <p style={{ marginTop: "16px" }}>
                You can manage your cookie preferences at any time through our
                website's cookie settings banner.
              </p>
            </div>
          </div>

          {/* Changes */}
          <div id="changes" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Document24Regular />
              8. Changes to This Privacy Policy
            </h2>
            <div className={styles.sectionContent}>
              <p>
                We may update this Privacy Policy from time to time. We will
                notify you of any changes by posting the new policy on this page
                and updating the "Last Updated" date.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div id="contact" className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <ContactCard24Regular />
              9. Contact Us
            </h2>
            <div className={styles.sectionContent}>
              <p>
                If you have any questions about this Privacy Policy, please
                contact us:
              </p>
              <div className={styles.contactCard}>
                <div className={styles.contactTitle}>Privacy Team</div>
                <p>
                  Email:{" "}
                  <a
                    href="mailto:privacy@quadrasystems.net"
                    className={styles.linkText}
                  >
                    privacy@quadrasystems.net
                  </a>
                </p>
                <p style={{ marginTop: "8px" }}>
                  Address: Quadrasystems.net India Private Limited
                  <br />
                  Bangalore, Karnataka, India
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          {/* Table of Contents */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.tocTitle}>On This Page</h3>
            {sections.map((section) => (
              <div
                key={section.id}
                className={`${styles.tocItem} ${
                  activeSection === section.id ? styles.tocItemActive : ""
                }`}
                onClick={() => scrollToSection(section.id)}
              >
                {section.icon}
                {section.label}
              </div>
            ))}
          </div>

          {/* Quick Contact */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.tocTitle}>Need Help?</h3>
            <div className={styles.sectionContent}>
              <p style={{ marginBottom: "16px" }}>
                Have questions about our privacy practices?
              </p>
              <Button
                appearance="primary"
                style={{ width: "100%", marginBottom: "8px" }}
                onClick={() =>
                  (window.location.href = "mailto:privacy@quadrasystems.net")
                }
              >
                <Mail24Regular style={{ marginRight: "8px" }} />
                Contact Privacy Team
              </Button>
            </div>
          </div>

          {/* Related Links */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.tocTitle}>Related</h3>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <a href="/terms" className={styles.linkText}>
                Terms of Service
              </a>
              <a href="/cookie-policy" className={styles.linkText}>
                Cookie Policy
              </a>
              <a href="/contact" className={styles.linkText}>
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
