# Catalog Expansion Spec — Uniform.lk

Mirrors the full uniformbucket.com top navigation, adapted for Sri Lanka.
Existing parent categories keep their current slugs. Subcategories are child
`product_cat` terms under those parents. Existing products get re-filed into
subcategories; 30 new products fill the gaps.

## Category tree (parent → children)

Slugs in parentheses. "→ existing" = assign that existing product to the subcategory.

### Corporate Uniforms (corporate-uniforms)
- Corporate Shirts (corporate-shirts) → existing UNLK-CRP-001
- Corporate Blouses & Tops (corporate-blouses-tops) → existing UNLK-CRP-002
- Corporate Trousers (corporate-trousers) → existing UNLK-CRP-003
- Corporate Blazers (corporate-blazers) → NEW UNLK-CRP-004
- Corporate Female Dress (corporate-female-dress) → NEW UNLK-CRP-005
- Corporate Female Kurti (corporate-female-kurti) → NEW UNLK-CRP-006
- Corporate Vests (corporate-vests) → NEW UNLK-CRP-007
- Corporate T-Shirts (corporate-t-shirts) → existing UNLK-TSH-001 (cross-assign)

### Hotel & Hospitality (hotel-hospitality-uniforms)
- Chef Coats (chef-coats) → existing UNLK-HTL-001
- Chef Trousers (chef-trousers) → NEW UNLK-HTL-004
- Chef Aprons (chef-aprons) → existing UNLK-HTL-003
- Chef Caps & Bandanas (chef-caps-bandanas) → NEW UNLK-HTL-005
- Waiter & Housekeeping Shirts (housekeeping-waiter-shirts) → NEW UNLK-HTL-006
- Waiter & Housekeeping Trousers (housekeeping-waiter-trousers) → NEW UNLK-HTL-007
- Waiter & Housekeeping Vests (housekeeping-waiter-vests) → existing UNLK-HTL-002
- Hotel Kurtis (hotel-kurtis) → NEW UNLK-HTL-008
- Hotel T-Shirts (hotel-t-shirts) → existing UNLK-TSH-002 (cross-assign)
- Hotel Linen (hotel-linen) → NEW UNLK-HTL-009 (simple product)
- Hotel Accessories (hotel-accessories) → NEW UNLK-HTL-010 (simple product)

### Healthcare Uniforms (healthcare-uniforms)
- Medical Scrubs (medical-scrubs) → existing UNLK-MED-001
- Lab Coats (lab-coats) → existing UNLK-MED-002
- Nurse Tunics (nurse-tunics) → NEW UNLK-MED-003
- Nurse & Ward Trousers (nurse-ward-trousers) → NEW UNLK-MED-004
- OT Gowns (ot-gowns) → NEW UNLK-MED-005
- Patient Gowns (patient-gowns) → NEW UNLK-MED-006

### Spa & Salon (spa-salon-uniforms)
- Spa Tunics & Tops (spa-tunics-tops) → existing UNLK-SPA-001
- Salon Smocks (salon-smocks) → existing UNLK-SPA-002
- Salon Aprons (salon-aprons) → NEW UNLK-SPA-003
- Spa Shirts (spa-shirts) → NEW UNLK-SPA-004
- Spa Trousers (spa-trousers) → NEW UNLK-SPA-005
- Spa & Client Gowns (spa-gowns) → NEW UNLK-SPA-006
- Salon Capes (salon-capes) → NEW UNLK-SPA-007
- Spa Pajama Sets (spa-pajamas) → NEW UNLK-SPA-008
- Spa Towels (spa-towels) → NEW UNLK-SPA-009 (simple product)

### Industrial & Workwear (industrial-workwear)
- Coveralls (coveralls) → existing UNLK-IND-001
- Hi-Vis Vests (hi-vis-vests) → existing UNLK-IND-002
- Hi-Vis T-Shirts (hi-vis-t-shirts) → NEW UNLK-IND-003
- Work Shirts (work-shirts) → NEW UNLK-IND-004
- Work Trousers (work-trousers) → NEW UNLK-IND-005
- Industrial Jackets (industrial-jackets) → NEW UNLK-IND-006

### Security Uniforms (security-uniforms)
- Security Shirts (security-shirts) → existing UNLK-SEC-001
- Security Trousers (security-trousers) → NEW UNLK-SEC-002
- Security Jackets (security-jackets) → NEW UNLK-SEC-003

### School Uniforms (school-uniforms)
- School Shirts (school-shirts) → existing UNLK-SCH-001
- School Trousers & Skirts (school-trousers-skirts) → NEW UNLK-SCH-002

### T-Shirts & Polos (t-shirts-polos)
- Polo T-Shirts (polo-t-shirts) → existing UNLK-TSH-001
- Round Neck T-Shirts (round-neck-t-shirts) → existing UNLK-TSH-002
- Reflective T-Shirts (reflective-t-shirts) → NEW UNLK-IND-003 (cross-assign)
- Full Sleeve T-Shirts (full-sleeve-t-shirts) → NEW UNLK-TSH-003

(New Arrivals and Sale stay as flat utility categories.)

## New products (30)

Size keys: XS-4XL, XS-2XL, S-4XL, M-4XL, SML (same ranges as upgrade-to-variable.mjs).
All prices LKR. `sale` = sale price if any. Simple = not variable, no size run.

| SKU | Name | Subcategory | Price | Sale | Sizes | Colors | Professions |
|---|---|---|---|---|---|---|---|
| UNLK-CRP-004 | Metro Corporate Blazer | corporate-blazers | 12950 | | XS-4XL | Navy, Charcoal, Black | Office Staff, Front Office, Receptionist |
| UNLK-CRP-005 | Skyline Shift Dress | corporate-female-dress | 8450 | | XS-2XL | Navy, Black, Burgundy | Office Staff, Front Office, Air Hostess |
| UNLK-CRP-006 | Lotus Office Kurti | corporate-female-kurti | 5950 | 4950 | XS-2XL | Sky Blue, White, Lilac | Office Staff, Front Office |
| UNLK-CRP-007 | Metro Suit Vest | corporate-vests | 7450 | | XS-4XL | Charcoal, Navy, Black | Office Staff, Waiter, Bartender |
| UNLK-HTL-004 | Brigade Chef Trousers | chef-trousers | 4950 | | XS-4XL | Black, Black Check, Charcoal | Chef |
| UNLK-HTL-005 | Brigade Chef Cap & Bandana Set | chef-caps-bandanas | 1750 | | SML | White, Black, Red | Chef |
| UNLK-HTL-006 | Lagoon Service Shirt | housekeeping-waiter-shirts | 4450 | | XS-4XL | White, Sky Blue, Burgundy | Waiter, Housekeeping, Restaurant & Cafe |
| UNLK-HTL-007 | Lagoon Service Trousers | housekeeping-waiter-trousers | 5250 | | XS-4XL | Black, Charcoal, Navy | Waiter, Housekeeping, Restaurant & Cafe |
| UNLK-HTL-008 | Araliya Hospitality Kurti | hotel-kurtis | 5750 | | XS-2XL | Teal, White, Sand | Housekeeping, Front Office, Receptionist |
| UNLK-HTL-009 | Resort Bed Sheet & Napkin Set | hotel-linen | 9950 | | simple | White | Housekeeping |
| UNLK-HTL-010 | Hospitality Tie & Scarf Set | hotel-accessories | 2950 | | simple | Burgundy, Navy | Front Office, Waiter, Receptionist |
| UNLK-MED-003 | CarePlus Nurse Tunic | nurse-tunics | 4950 | | XS-4XL | White, Ceil Blue, Teal | Nurse, Caregiver |
| UNLK-MED-004 | CarePlus Ward Trousers | nurse-ward-trousers | 4450 | | XS-4XL | White, Navy, Ceil Blue | Nurse, Caregiver |
| UNLK-MED-005 | SteriGuard OT Gown | ot-gowns | 5450 | | S-4XL | Surgical Green, Ceil Blue | Doctor, Nurse |
| UNLK-MED-006 | ComfortCare Patient Gown | patient-gowns | 2950 | 2450 | S-4XL | Sky Blue, Mint Green | Caregiver |
| UNLK-SPA-003 | Bloom Salon Apron | salon-aprons | 2750 | | SML | Black, Blush Pink, Charcoal | Salon Stylist, Beauty Advisor |
| UNLK-SPA-004 | Serene Spa Shirt | spa-shirts | 4750 | | XS-4XL | White, Sage Green, Stone | Therapist |
| UNLK-SPA-005 | Serene Spa Trousers | spa-trousers | 4650 | | XS-4XL | White, Stone, Black | Therapist |
| UNLK-SPA-006 | Villa Spa Client Gown | spa-gowns | 5950 | | SML | White, Sand | Therapist |
| UNLK-SPA-007 | Shear Salon Cutting Cape | salon-capes | 2250 | | simple | Black, Silver Gray | Salon Stylist |
| UNLK-SPA-008 | Villa Therapy Pajama Set | spa-pajamas | 6450 | | XS-2XL | White, Sand, Sage Green | Therapist |
| UNLK-SPA-009 | Plush Spa Towel Set | spa-towels | 4950 | 3950 | simple | White, Stone | Therapist |
| UNLK-IND-003 | ToughWear Hi-Vis T-Shirt | hi-vis-t-shirts | 2450 | | M-4XL | Fluorescent Yellow, Hi-Vis Orange | Factory Worker, Construction Worker, Warehouse Staff |
| UNLK-IND-004 | WorkForce Drill Work Shirt | work-shirts | 4250 | | S-4XL | Khaki, Royal Blue, Charcoal | Factory Worker, Mechanic, Electrician |
| UNLK-IND-005 | WorkForce Cargo Work Trousers | work-trousers | 5950 | | S-4XL | Khaki, Charcoal, Navy | Factory Worker, Construction Worker, Mechanic |
| UNLK-IND-006 | WorkForce Site Jacket | industrial-jackets | 8950 | 7950 | S-4XL | Navy, Charcoal, Hi-Vis Orange | Construction Worker, Engineer & Technician |
| UNLK-SEC-002 | GuardPro Duty Trousers | security-trousers | 4950 | | S-4XL | Navy, Black | Security Guard |
| UNLK-SEC-003 | GuardPro Patrol Jacket | security-jackets | 8450 | | S-4XL | Navy, Black | Security Guard, Driver |
| UNLK-SCH-002 | Scholar School Trousers & Skirt | school-trousers-skirts | 2950 | | XS-2XL | Navy, White, Black | Teacher & Student |
| UNLK-TSH-003 | TeamWear Full Sleeve T-Shirt | full-sleeve-t-shirts | 2450 | | XS-4XL | White, Navy, Black, Maroon | Office Staff, Event Crew |

New color terms needed: Black Check, Lilac, Sand, Surgical Green, Mint Green,
Blush Pink, Hi-Vis Orange, Khaki, Silver Gray.

## By Profession menu (product tags)

Existing tags: Chef, Doctor, Nurse, Front Office, Security Guard, Therapist,
Factory Worker, Teacher & Student, Office Staff.

New tags: Waiter (waiter), Housekeeping (housekeeping), Restaurant & Cafe
(restaurant-cafe), Bartender (bartender), Receptionist (receptionist),
Caregiver (caregiver), Salon Stylist (salon-stylist), Beauty Advisor
(beauty-advisor), Construction Worker (construction-worker), Warehouse Staff
(warehouse-staff), Mechanic (mechanic), Electrician (electrician), Engineer &
Technician (engineer-technician), Driver (driver), Air Hostess (air-hostess),
Event Crew (event-crew).

Every profession tag must have at least one product (per table above; existing
products keep their current profession tags). The By Profession nav dropdown
lists all 25 professions linking to /product-tag/<slug>/.
