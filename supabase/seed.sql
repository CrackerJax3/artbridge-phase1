-- Artist profiles table
CREATE TABLE IF NOT EXISTS artist_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  artist_name TEXT NOT NULL,
  bio TEXT DEFAULT '',
  location TEXT DEFAULT '',
  art_types TEXT[] DEFAULT '{}',
  primary_revenue_goal TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Opportunities table
CREATE TABLE IF NOT EXISTS opportunities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL,
  company TEXT NOT NULL,
  budget_range TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  art_type_fit TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  industry TEXT NOT NULL,
  email TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Portfolio items table
CREATE TABLE IF NOT EXISTS portfolio_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  dimensions_medium TEXT DEFAULT '',
  year INTEGER,
  image_url TEXT DEFAULT '',
  ai_proposal TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE artist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON artist_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON artist_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON artist_profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own portfolio" ON portfolio_items FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view opportunities" ON opportunities FOR SELECT USING (true);
CREATE POLICY "Anyone can view contacts" ON contacts FOR SELECT USING (true);

-- Seed opportunities
INSERT INTO opportunities (type, company, budget_range, description, tags, art_type_fit) VALUES
('Brand Partnership', 'Nike', '$5,000–$15,000', 'Nike seeks visual artists to create limited-edition apparel graphics and campaign imagery celebrating athletic culture.', ARRAY['sportswear', 'lifestyle', 'campaign'], ARRAY['Illustration', 'Digital Art', 'Photography', 'Painting']),
('Public Art Commission', 'Denver Arts & Venues', '$20,000–$80,000', 'Public mural project for the new transit station expansion. Must reflect Denver cultural identity.', ARRAY['public art', 'civic', 'transit'], ARRAY['Mural', 'Painting', 'Street Art', 'Installation']),
('Hotel Art Program', 'Marriott International', '$3,000–$10,000 per piece', 'Curating original artwork for 12 new boutique properties across the US. Looking for local artists who capture regional identity.', ARRAY['hospitality', 'interior', 'regional'], ARRAY['Painting', 'Photography', 'Sculpture', 'Print', 'Textile']),
('Grant', 'NEA – National Endowment for the Arts', '$10,000–$50,000', 'Individual Artist Fellowship grants supporting the creation of new work in any visual art discipline.', ARRAY['grant', 'fellowship', 'federal'], ARRAY['Sculpture', 'Painting', 'Photography', 'Mural', 'Street Art', 'Installation', 'Digital Art', 'Illustration', 'Textile', 'Mixed Media', 'Print', 'Video Art']),
('Brand Licensing', 'Anthropologie', '$2,000–$8,000', 'Home goods and apparel brand seeks surface pattern designers and illustrators for seasonal collections.', ARRAY['retail', 'surface pattern', 'fashion'], ARRAY['Illustration', 'Textile', 'Print', 'Digital Art', 'Painting']),
('Experiential Activation', 'Google', '$15,000–$40,000', 'Interactive installation for Google''s annual developer conference. Should integrate with technology themes.', ARRAY['tech', 'interactive', 'experiential'], ARRAY['Installation', 'Digital Art', 'Video Art', 'Mixed Media', 'Sculpture']),
('Editorial Commission', 'The New York Times', '$500–$2,000', 'The NYT regularly commissions illustrators for editorial pieces, op-eds, and feature stories.', ARRAY['editorial', 'publishing', 'media'], ARRAY['Illustration', 'Digital Art', 'Photography', 'Print']),
('Gallery Exhibition', 'Pace Gallery', 'Revenue share + $1,000–$5,000 stipend', 'Group exhibition exploring digital identity and physical materials. Seeking emerging and mid-career artists.', ARRAY['gallery', 'exhibition', 'emerging'], ARRAY['Digital Art', 'Mixed Media', 'Photography', 'Video Art', 'Installation', 'Sculpture']),
('Residency', 'MacDowell Colony', '$5,000 stipend + housing', 'Four-week artist residency providing uninterrupted time to develop new work. All disciplines welcome.', ARRAY['residency', 'retreat', 'professional development'], ARRAY['Sculpture', 'Painting', 'Photography', 'Mural', 'Installation', 'Digital Art', 'Illustration', 'Textile', 'Mixed Media', 'Print', 'Video Art']),
('Corporate Art Program', 'Salesforce', '$8,000–$25,000', 'Global tech company curating original artwork for new headquarters and regional offices. Preference for work exploring connectivity and community.', ARRAY['corporate', 'office', 'tech'], ARRAY['Painting', 'Photography', 'Sculpture', 'Mixed Media', 'Installation', 'Digital Art']),
('Brand Campaign', 'Patagonia', '$6,000–$20,000', 'Outdoor apparel brand seeking artists to create campaign visuals around environmental advocacy and adventure culture.', ARRAY['outdoor', 'sustainability', 'campaign'], ARRAY['Photography', 'Illustration', 'Painting', 'Print', 'Digital Art']),
('Mural Commission', 'Spotify', '$10,000–$30,000', 'Spotify office murals in major cities celebrating music culture, diversity, and local artistry.', ARRAY['music', 'corporate', 'mural'], ARRAY['Mural', 'Street Art', 'Illustration', 'Digital Art', 'Painting']),
('Licensing Deal', 'Target (Threshold Collection)', '$1,500–$5,000 + royalties', 'Mass market home goods brand licensing original patterns and artwork for affordable home decor line.', ARRAY['retail', 'licensing', 'home goods'], ARRAY['Illustration', 'Textile', 'Print', 'Painting', 'Photography', 'Digital Art']),
('Public Art Grant', 'Bloomberg Philanthropies', '$25,000–$100,000', 'Bloomberg Arts initiative supporting large-scale public art in underserved communities. Priority given to community-engaged projects.', ARRAY['public art', 'community', 'grant'], ARRAY['Mural', 'Sculpture', 'Installation', 'Street Art', 'Mixed Media']),
('Brand Partnership', 'Levi Strauss & Co.', '$5,000–$18,000', 'Levi''s Artist Collaboration Program pairing visual artists with apparel design team for limited capsule collections.', ARRAY['fashion', 'apparel', 'collaboration'], ARRAY['Illustration', 'Photography', 'Painting', 'Digital Art', 'Print', 'Street Art']),
('Workshop / Teaching', 'MoMA Learning', '$2,000–$5,000 per workshop', 'MoMA invites working artists to lead hands-on community workshops. Topics range from printmaking to digital media.', ARRAY['education', 'museum', 'workshop'], ARRAY['Print', 'Painting', 'Sculpture', 'Digital Art', 'Photography', 'Mixed Media', 'Illustration']),
('Real Estate Art Program', 'Related Companies', '$15,000–$60,000', 'Luxury residential developer integrating art into building lobbies, amenity spaces, and common areas.', ARRAY['real estate', 'interior', 'luxury'], ARRAY['Sculpture', 'Painting', 'Photography', 'Textile', 'Mixed Media', 'Installation']);

-- Seed contacts
INSERT INTO contacts (name, role, company, industry, email, notes) VALUES
('Sarah Chen', 'Art Director', 'Wieden+Kennedy', 'Advertising Agency', 'sarah.chen@wk.com', 'Focuses on campaign art for athletic and lifestyle brands. Strong interest in street-influenced aesthetics.'),
('Marcus Webb', 'Senior Curator', 'San Francisco Museum of Modern Art', 'Museum', 'mwebb@sfmoma.org', 'Specializes in emerging digital and new media artists. Curates annual open call exhibitions.'),
('Diana Torres', 'Brand Partnerships Lead', 'Spotify', 'Tech / Music', 'diana.torres@spotify.com', 'Manages artist collaboration program. Oversees mural commissions globally and office art activations.'),
('James Okafor', 'Public Art Program Manager', 'City of Chicago Office of Public Art', 'Civic / Government', 'jokafor@cityofchicago.gov', 'Administers RFQs for permanent and temporary public art installations throughout Chicago.'),
('Priya Sharma', 'Creative Director', 'Anthropologie', 'Retail / Fashion', 'psharma@anthropologie.com', 'Seeks surface pattern artists and illustrators for seasonal home and apparel collections.'),
('Tom Nakamura', 'Hotel Art Curator', 'Marriott International (Autograph Collection)', 'Hospitality', 'tnakamura@marriott.com', 'Curates artwork for boutique hotel properties. Prefers regionally rooted work with strong narrative.'),
('Alicia Drummond', 'Experiential Producer', 'IDEO', 'Design / Experiential Agency', 'adrummond@ideo.com', 'Produces immersive activations for tech clients. Sources installation and interactive artists.'),
('Carlos Reyes', 'Grants Manager', 'The Andy Warhol Foundation', 'Foundation / Arts Funding', 'creyes@warholfoundation.org', 'Manages artist grants. Particularly interested in experimental and cross-disciplinary visual work.'),
('Naomi Grant', 'Licensing Manager', 'Target Corporation (Threshold)', 'Retail', 'ngrant@target.com', 'Oversees art licensing for Target home goods line. Interested in diverse, contemporary aesthetics.'),
('David Park', 'Art Director', 'The New York Times', 'Publishing / Media', 'dpark@nytimes.com', 'Commissions illustrators for editorial and feature stories. Quick turnaround, weekly briefs.'),
('Fatima Al-Hassan', 'Corporate Art Advisor', 'Salesforce', 'Tech / Corporate', 'falhassan@salesforce.com', 'Manages Salesforce global art program. Seeking large-format works exploring connection and community.'),
('Brendan Walsh', 'Gallery Director', 'Pace Gallery (New York)', 'Gallery', 'bwalsh@pacegallery.com', 'Represents mid-career and established artists. Actively building roster of digital and mixed-media artists.'),
('Jasmine Rivera', 'Creative Partnerships', 'Levi Strauss & Co.', 'Fashion / Apparel', 'jrivera@levi.com', 'Manages Levi''s artist collaboration program. Loves community-based and street art-influenced work.'),
('Neil Forsythe', 'Residency Coordinator', 'Headlands Center for the Arts', 'Residency Program', 'nforsythe@headlands.org', 'Coordinates artist residency programs. Looks for community-engaged and experimental practices.'),
('Simone Beaumont', 'Creative Director', 'Vogue Living', 'Publishing / Media', 'sbeaumont@vogue.com', 'Commissions photographers and visual artists for editorial spreads and digital content.'),
('Kevin Liu', 'Director of Community Programs', 'Bloomberg Philanthropies', 'Foundation / Philanthropy', 'kliu@bloomberg.org', 'Oversees public art grants for underserved communities. Prioritizes equity and community engagement.'),
('Rachel Moore', 'Brand Manager', 'Patagonia', 'Outdoor / Apparel', 'rmoore@patagonia.com', 'Sources artists for environmental campaigns and retail activations. Strong preference for authentic storytelling.'),
('Andre Petit', 'Art Acquisitions Manager', 'Related Companies', 'Real Estate Development', 'apetit@related.com', 'Acquires art for luxury residential and commercial properties. Budget-flexible for exceptional work.'),
('Monica Zhang', 'Art Director', 'NIKE Brand Creative', 'Sportswear / Lifestyle', 'mzhang@nike.com', 'Commissions graphic artists and photographers for limited drops and global campaigns.'),
('Elijah Brown', 'Executive Director', 'Arts for LA', 'Arts Nonprofit', 'ebrown@artsforla.org', 'Administers grants and professional development programs for LA-based visual artists.'),
('Camille Durand', 'Creative Technologist', 'Google Creative Lab', 'Tech / Interactive', 'cdurand@google.com', 'Sources artists for interactive and experimental installations at Google events and campuses.'),
('Hassan Ali', 'Curator', 'The Broad Museum', 'Museum', 'hali@thebroad.org', 'Curates group exhibitions and manages the museum''s emerging artist fellowship program.');
