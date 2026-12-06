/**
 * The church header and footer. They are hidden with CSS on full-screen pages
 * such as the convention guide (see globals.css), which works the same at
 * saltcitycentral.org/allabouttfc and at allabouttfc.com.
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return <div className="site-chrome">{children}</div>;
}
