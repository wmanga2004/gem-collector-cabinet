import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL } from "../lib/gem-catalog";

export function SiteFooter() {
  return (
    <footer className="chrome-footer">
      <div className="footer-grid">
        <div>
          <h4>Shop</h4>
          <Link to="/">Collection</Link>
          <Link to="/shop">Showcase</Link>
          <Link to="/order">How to buy</Link>
        </div>
        <div>
          <h4>Wood notes</h4>
          <Link to="/notes" hash="care">
            Caring for wood jewelry
          </Link>
          <Link to="/notes" hash="chain-or-leather">
            Chain or leather
          </Link>
          <Link to="/notes" hash="colors-vary">
            Why colors vary
          </Link>
        </div>
        <div>
          <h4>Studio</h4>
          <Link to="/story">Wood to you</Link>
          <Link to="/order" hash="contact">
            Contact
          </Link>
        </div>
        <div>
          <h4>Contact</h4>
          <a href={`sms:${CONTACT_PHONE_TEL}`}>Text {CONTACT_PHONE}</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span>Emlenton, Pennsylvania</span>
        </div>
      </div>
      <div className="footer-meta">
        <span>© Holly Gems</span>
        <span>Handmade · American holly · Veteran owned</span>
        <Link to="/inquiries">Owner</Link>
      </div>
    </footer>
  );
}
