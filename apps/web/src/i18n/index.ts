import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  it: {
    translation: {
      brand: 'TRIAGRONOMIA',
      tagline: 'Scienza Agronomica, Precisione Digitale & Gestione Tappeti Erbosi',
      nav: {
        company: 'Azienda & Filosofia',
        products: 'I Nostri Software',
        login: 'Area Riservata',
        logout: 'Esci',
      },
      hero: {
        badge: 'ECOSISTEMA DIGITALE EUROPEO PER GOLF & TURF',
        title: 'Dalla ricerca sul campo al controllo totale del circolo.',
        subtitle:
          'Triagronomia unisce agronomia applicata, modellistica predittiva e controllo di gestione in una suite software progettata per i migliori golf club europei.',
        ctaCourse: 'Esplora Course Sentinel',
        ctaDollar: 'Scopri DollarSpot Sentinel',
      },
      philosophy: {
        title: 'La Nostra Filosofia Agronomica',
        p1Title: 'Misurare prima di intervenire',
        p1Desc: 'Ogni decisione nasce da dati oggettivi: evapotraspirazione, ore macchina, bilanci idrici e consumi reali.',
        p2Title: 'Efficienza economica e sostenibilità',
        p2Desc: 'Riduciamo sprechi idrici, carburanti e input chimici traducendo ogni lavorazione in indicatori chiari per la Direzione.',
        p3Title: 'Pensato per chi lavora sul campo',
        p3Desc: 'Interfacce touch immediate per i Greenkeeper e strumenti analitici avanzati per Superintendent e Agronomi.',
      },
      products: {
        csDesc: 'Gestionale operativo, controllo costi, flotta, magazzino, meteo ET0 e irrigazione intelligente per campi da golf.',
        dsDesc: 'Modello predittivo di rischio Sclerotinia homoeocarpa (Dollar Spot) e supporto decisionale fitosanitario.',
        features: 'Funzionalità Principali',
        accessBtn: 'Accedi al Portale',
      },
      roles: {
        ADMIN: 'Admin Triagronomia',
        DIREZIONE: 'Direzione / Segreteria',
        AGRONOMO: 'Agronomo',
        SUPERINTENDENT: 'Superintendent',
        GREENKEEPER: 'Greenkeeper',
      },
      app: {
        fieldEntry: 'Registro Campo',
        dashboard: 'Cruscotto & Costi',
        weather: 'Meteo & Irrigazione',
        fleet: 'Flotta & Magazzino',
        adminPanel: 'Console Licenze & Campi',
        selectCourse: 'Circolo attivo',
        previewAs: 'Anteprima Live Ruolo',
        saveWork: 'Registra Lavorazione',
        exportPdf: 'Esporta PDF',
        licenseExpiredTitle: 'Licenza Sospesa o Scaduta',
        licenseExpiredMsg: 'Il piano del circolo risulta scaduto. Contatta Triagronomia per il rinnovo immediato.',
      },
    },
  },
  en: {
    translation: {
      brand: 'TRIAGRONOMIA',
      tagline: 'Agronomic Science, Digital Precision & Turfgrass Management',
      nav: {
        company: 'Company & Philosophy',
        products: 'Our Software',
        login: 'Client Login',
        logout: 'Sign Out',
      },
      hero: {
        badge: 'EUROPEAN DIGITAL ECOSYSTEM FOR GOLF & TURF',
        title: 'From field science to complete club control.',
        subtitle:
          'Triagronomia combines applied agronomy, predictive modeling, and management control in a SaaS suite built for leading European golf clubs.',
        ctaCourse: 'Explore Course Sentinel',
        ctaDollar: 'Discover DollarSpot Sentinel',
      },
      philosophy: {
        title: 'Our Agronomic Philosophy',
        p1Title: 'Measure before acting',
        p1Desc: 'Every decision starts from objective data: evapotranspiration, machine hours, water balance, and real inputs.',
        p2Title: 'Cost efficiency & sustainability',
        p2Desc: 'We cut water, fuel, and chemical waste while translating every operation into clear financial KPIs for Management.',
        p3Title: 'Built for turf professionals',
        p3Desc: 'Touch-friendly mobile logging for Greenkeepers and deep analytics for Superintendents and Agronomists.',
      },
      products: {
        csDesc: 'Operations management, cost control, fleet, warehouse, ET0 weather, and smart irrigation for golf courses.',
        dsDesc: 'Predictive risk modeling for Sclerotinia homoeocarpa (Dollar Spot) and turf disease decision support.',
        features: 'Key Capabilities',
        accessBtn: 'Open Portal',
      },
      roles: {
        ADMIN: 'Triagronomia Admin',
        DIREZIONE: 'Management / Club Office',
        AGRONOMO: 'Agronomist',
        SUPERINTENDENT: 'Superintendent',
        GREENKEEPER: 'Greenkeeper',
      },
      app: {
        fieldEntry: 'Field Log',
        dashboard: 'Cruscotto & Costi',
        weather: 'Weather & Irrigation',
        fleet: 'Fleet & Warehouse',
        adminPanel: 'Licenses & Courses Console',
        selectCourse: 'Active Course',
        previewAs: 'Live Role Preview',
        saveWork: 'Save Work Log',
        exportPdf: 'Export PDF',
        licenseExpiredTitle: 'License Expired or Suspended',
        licenseExpiredMsg: 'Your club subscription has expired. Please contact Triagronomia to renew access.',
      },
    },
  },
  fr: {
    translation: {
      brand: 'TRIAGRONOMIA',
      tagline: 'Science Agronomique, Précision Numérique & Gestion des Gazons',
      nav: {
        company: 'Entreprise & Philosophie',
        products: 'Nos Logiciels',
        login: 'Espace Client',
        logout: 'Déconnexion',
      },
      hero: {
        badge: 'ÉCOSYSTÈME NUMÉRIQUE EUROPÉEN POUR GOLF & GAZON',
        title: 'De la science du terrain au contrôle total du club.',
        subtitle:
          'Triagronomia réunit agronomie appliquée, modélisation prédictive et contrôle de gestion dans une suite conçue pour les golfs européens.',
        ctaCourse: 'Découvrir Course Sentinel',
        ctaDollar: 'Découvrir DollarSpot Sentinel',
      },
      philosophy: {
        title: 'Notre Philosophie Agronomique',
        p1Title: 'Mesurer avant d’agir',
        p1Desc: 'Chaque décision repose sur des données objectives : évapotranspiration, heures machines, bilan hydrique et intrants réels.',
        p2Title: 'Efficacité économique et durabilité',
        p2Desc: 'Réduction du gaspillage d’eau, de carburant et d’intrants avec des indicateurs financiers clairs pour la Direction.',
        p3Title: 'Conçu pour les équipes terrain',
        p3Desc: 'Saisie tactile rapide pour les Jardiniers et outils analytiques avancés pour Intendants et Agronomes.',
      },
      products: {
        csDesc: 'Gestion opérationnelle, contrôle des coûts, flotte, stock, météo ET0 et irrigation intelligente pour golfs.',
        dsDesc: 'Modèle prédictif de risque Dollar Spot et aide à la décision phytosanitaire.',
        features: 'Fonctionnalités Clés',
        accessBtn: 'Accéder au Portail',
      },
      roles: {
        ADMIN: 'Admin Triagronomia',
        DIREZIONE: 'Direction / Secrétariat',
        AGRONOMO: 'Agronome',
        SUPERINTENDENT: 'Intendant de Terrain',
        GREENKEEPER: 'Jardinier de Golf',
      },
      app: {
        fieldEntry: 'Saisie Terrain',
        dashboard: 'Salle de Contrôle',
        weather: 'Météo & Irrigation',
        fleet: 'Flotte & Stock',
        adminPanel: 'Console Licences & Golfs',
        selectCourse: 'Golf actif',
        previewAs: 'Aperçu Rôle en Direct',
        saveWork: 'Enregistrer l’Intervention',
        exportPdf: 'Exporter PDF',
        licenseExpiredTitle: 'Licence Expirée ou Suspendue',
        licenseExpiredMsg: 'L’abonnement de votre club a expiré. Veuillez contacter Triagronomia pour le renouveler.',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('tria_lang') || 'it',
  fallbackLng: 'it',
  interpolation: { escapeValue: false },
});

export default i18n;
