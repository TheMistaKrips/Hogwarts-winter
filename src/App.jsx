import { useCallback, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Modal from './components/Modal.jsx';
import { SparkleLayer, ScrollWand, SideNav } from './components/Magic.jsx';
import { sideNav } from './data.js';
import { BookingForm, Policy } from './components/Booking.jsx';
import {
  About,
  Events,
  Venue,
  Pricing,
  Transfer,
  Gallery,
  Faq,
  Contacts,
  Footer,
  MobileCta,
} from './components/Sections.jsx';

export default function App() {
  const [booking, setBooking] = useState(null); // null | { tariff }
  const [policyOpen, setPolicyOpen] = useState(false);

  const openBooking = useCallback((tariff) => setBooking({ tariff: tariff || null }), []);
  const closeBooking = useCallback(() => setBooking(null), []);
  const openPolicy = useCallback(() => setPolicyOpen(true), []);
  const closePolicy = useCallback(() => setPolicyOpen(false), []);

  return (
    <>
      <ScrollWand />
      <Header onBook={openBooking} />
      <SideNav items={sideNav} />
      <main>
        <Hero onBook={openBooking} />
        <About />
        <Events />
        <Venue />
        <Pricing onBook={openBooking} />
        <Transfer />
        <Gallery />
        <Faq />
        <Contacts onBook={openBooking} />
      </main>
      <Footer onPolicy={openPolicy} />
      <MobileCta onBook={openBooking} />
      <SparkleLayer />

      <Modal open={!!booking} onClose={closeBooking} label="Заявка на смену">
        {booking && <BookingForm initialTariff={booking.tariff} onPolicy={openPolicy} />}
      </Modal>
      <Modal open={policyOpen} onClose={closePolicy} label="Политика обработки персональных данных" className="modal--wide">
        <Policy />
      </Modal>
    </>
  );
}
