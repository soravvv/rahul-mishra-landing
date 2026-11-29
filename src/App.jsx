import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import Services from './components/Services/Services';
import Approach from './components/Approach/Approach';
import RegistrationForm from './components/RegistrationForm/RegistrationForm';
import Footer from './components/Footer/Footer';
import content from './content/pageContent.json';

const servicesLabel = content.navigation.find((link) => link.href === '#services').label;

/** Page composition. All copy comes from content/pageContent.json. */
export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header brand={content.brand} links={content.navigation} />
      <main id="main" tabIndex={-1}>
        <Hero hero={content.hero} />
        <Services
          label={servicesLabel}
          heading={content.servicesHeading}
          intro={content.servicesIntro}
          services={content.services}
        />
        <Approach heading={content.approachHeading} steps={content.approach} />
        <RegistrationForm content={content.registration} />
      </main>
      <Footer brand={content.brand} footer={content.footer} />
    </>
  );
}
