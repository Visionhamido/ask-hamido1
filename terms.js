(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1) بيانات القاموس  —  عربي | إنجليزي   (الفاصل "/" = مرادفات)
     لإضافة مصطلح جديد: أضف سطراً بنفس الصيغة تحت التصنيف المناسب.
     ------------------------------------------------------------------ */
  const RAW = `
# عناصر معمارية
جدار/حائط|Wall
جدار حامل|Load-bearing Wall
جدار فاصل/قاطع|Partition Wall
جدار استنادي|Retaining Wall
جدار ستائري|Curtain Wall
جدار مزدوج|Cavity Wall
سقف|Roof/Ceiling
سقف مستعار/سقف معلق|False Ceiling/Suspended Ceiling
سقف مسطح|Flat Roof
سقف مائل|Pitched Roof
جملون|Gable Roof
سطح|Roof/Rooftop
بلاطة|Slab
أرضية|Floor
طابق|Floor/Storey
طابق أرضي|Ground Floor
طابق أول|First Floor
طابق متكرر|Typical Floor
طابق أخير|Top Floor
قبو/بدروم/سوتيران|Basement
ميزانين/نصف طابق|Mezzanine
درج/سلم|Stairs/Staircase
شاحط|Stair Flight
بسطة|Landing
قائمة (الدرجة)|Riser
نائمة (الدرجة)|Tread
درابزين/سياج الدرج|Handrail/Railing/Balustrade
بيت الدرج|Stairwell
سلم متحرك|Escalator
مصعد/أسانسير|Elevator/Lift
بئر المصعد|Elevator Shaft
منحدر/رامب|Ramp
ممر|Corridor/Passage
رواق|Portico/Gallery
بهو/ردهة|Lobby/Foyer
صالة|Hall
غرفة جلوس|Living Room
غرفة نوم|Bedroom
غرفة ضيوف/صالون|Reception Room/Guest Room
غرفة سفرة/غرفة طعام|Dining Room
مطبخ|Kitchen
حمام|Bathroom
مرحاض/دورة مياه|Toilet/WC
مدخل|Entrance
مدخل رئيسي|Main Entrance
شرفة/بلكون|Balcony
تراس|Terrace
فناء/حوش|Courtyard
حديقة|Garden
مستودع/مخزن|Storage Room/Warehouse
غرفة غسيل|Laundry Room
غرفة ملابس|Dressing Room/Walk-in Closet
خزانة جدارية|Built-in Wardrobe
كراج/مرآب|Garage
موقف سيارات|Car Park/Parking
بوابة|Gate
سور|Fence/Boundary Wall
مدخنة|Chimney
مدفأة|Fireplace
كوة/طاقة|Niche
مظلة|Canopy/Awning
برج|Tower
قبة|Dome
قبوة (سقف مقوس)|Vault
قبوة برميلية|Barrel Vault
قبوة متقاطعة|Groin Vault
مئذنة|Minaret
محراب|Mihrab
إيوان|Iwan
مشربية|Mashrabiya
مقرنصات|Muqarnas
قوس/عقد|Arch
عقد مدبب|Pointed Arch
عقد نصف دائري|Semicircular Arch
عقد حدوي|Horseshoe Arch
عمود (معماري)|Column
تاج العمود|Capital
قاعدة العمود|Column Base
جذع العمود|Shaft
رواق معمد|Colonnade
دعامة|Buttress
ركيزة|Pier
كورنيش|Cornice
إفريز|Frieze
بروز|Projection/Overhang
كاسرات الشمس|Brise-soleil/Sun Breakers
زخرفة|Ornament/Decoration
فسيفساء|Mosaic
خط عربي|Arabic Calligraphy
عتب/عتبة علوية|Lintel
عتبة|Threshold
عتبة النافذة|Window Sill
# فتحات وواجهات
باب|Door
نافذة/شباك|Window
فتحة|Opening
باب منزلق/باب سحاب|Sliding Door
باب مطوي|Folding Door
باب دوار|Revolving Door
باب مزدوج|Double Door
باب حريق|Fire Door
باب رئيسي|Main Door
حلق الباب/إطار الباب|Door Frame
ضلفة|Leaf/Sash
مفصلة|Hinge
قفل|Lock
مقبض|Handle
شيش حصيرة|Roller Shutter
ستارة|Curtain
نافذة ثابتة|Fixed Window
نافذة منزلقة|Sliding Window
نافذة مفصلية|Casement Window
نافذة قلابة|Tilt Window/Awning Window
نافذة علوية|Clerestory Window
منور|Light Well
منور سقفي/نافذة سقفية|Skylight
زجاج|Glass
زجاج مزدوج|Double Glazing
زجاج مقسى|Tempered Glass
زجاج رقائقي|Laminated Glass
زجاج عاكس|Reflective Glass
واجهة|Facade/Elevation
واجهة رئيسية|Main Facade
واجهة زجاجية|Glass Facade
واجهة ستائرية|Curtain Wall Facade
واجهة مهواة|Ventilated Facade
كسوة|Cladding
كسوة حجرية|Stone Cladding
فتحة تهوية|Ventilation Opening/Vent
# إنشائي
أساس|Foundation
أساس منفرد|Isolated Footing
أساس شريطي|Strip Footing
أساس مشترك|Combined Footing
لبشة|Raft Foundation/Mat Foundation
أساس خازوقي|Pile Foundation
خازوق|Pile
رأس الخازوق|Pile Cap
ميدة|Tie Beam/Grade Beam
جسر/كمرة/رافدة|Beam
جسر ساقط|Dropped Beam
جسر مخفي|Hidden Beam/Flat Beam
جسر مستمر|Continuous Beam
جسر بسيط الاستناد|Simply Supported Beam
جائز رئيسي|Girder
كابولي|Cantilever
عمود (إنشائي)|Structural Column
عمود قصير|Short Column
عمود نحيف|Slender Column
بلاطة مصمتة|Solid Slab
بلاطة هوردي|Hourdi Slab/Ribbed Slab
بلاطة مسطحة|Flat Slab
بلاطة عصب|Waffle Slab
جدار قص|Shear Wall
نواة (مصعد ودرج)|Core
إطار|Frame
إطار خرساني|Concrete Frame
هيكل معدني|Steel Structure
جمالون|Truss
قطاع حديد|Steel Section
مقطع آي|I-Beam
لحام|Welding
براغي|Bolts
صفيحة قاعدة|Base Plate
وصلة|Connection/Joint
فاصل تمدد|Expansion Joint
فاصل زلزالي|Seismic Joint
حديد تسليح|Reinforcing Steel/Rebar
تسليح|Reinforcement
كانات/أساور|Stirrups/Ties
غطاء خرساني|Concrete Cover
طول التراكب|Lap Length
طول التثبيت|Development Length
خرسانة مسلحة|Reinforced Concrete
خرسانة عادية|Plain Concrete
خرسانة جاهزة|Ready-Mix Concrete
خرسانة سابقة الإجهاد|Prestressed Concrete
خرسانة مسبقة الصب|Precast Concrete
شدة/قالب|Formwork/Shuttering
سقالة|Scaffolding
دعامات مؤقتة|Shoring/Props
صب الخرسانة|Concrete Pouring/Casting
هز الخرسانة|Concrete Vibration
معالجة الخرسانة|Concrete Curing
مقاومة الانضغاط|Compressive Strength
مقاومة الشد|Tensile Strength
مقاومة القص|Shear Strength
عزم الانحناء|Bending Moment
قوة القص|Shear Force
قوة محورية|Axial Force
أحمال|Loads
حمل ميت|Dead Load
حمل حي|Live Load
حمل الرياح|Wind Load
حمل زلزالي|Seismic Load
إجهاد|Stress
انفعال|Strain
سهم/ترخيم|Deflection
تشقق|Cracking
انبعاج|Buckling
انهيار|Failure/Collapse
عامل أمان|Factor of Safety
بحر|Span
شبكة الأعمدة|Column Grid
محور|Axis/Grid Line
مقطع عرضي|Cross Section
مقطع طولي|Longitudinal Section
تربة|Soil
قدرة تحمل التربة|Soil Bearing Capacity
تقرير التربة|Soil Report/Geotechnical Report
حفر|Excavation
ردم|Backfill
دك|Compaction
هبوط|Settlement
هبوط تفاضلي|Differential Settlement
منسوب|Level/Elevation
منسوب الماء الجوفي|Groundwater Table
زلزال|Earthquake
مقاومة الزلازل|Seismic Resistance
كود البناء|Building Code
منشأ|Structure
# مواد البناء
إسمنت|Cement
رمل|Sand
حصى/بحص|Gravel/Aggregate
ركام|Aggregate
مونة|Mortar
مونة إسمنتية|Cement Mortar
جبس/جص|Gypsum
كلس/جير|Lime
طوب|Brick
طوب أحمر|Red Brick
بلوك|Block
بلوك إسمنتي|Concrete Block
بلوك خفيف|Lightweight Block
بلوك إسفنجي|Aerated Concrete Block
حجر|Stone
حجر كلسي|Limestone
حجر بازلتي|Basalt
رخام|Marble
غرانيت|Granite
خشب|Wood/Timber
خشب رقائقي|Plywood
خشب حبيبي|Particle Board
ألمنيوم|Aluminum
حديد|Iron
فولاذ/صلب|Steel
نحاس|Copper
بلاستيك|Plastic
عزل|Insulation
عزل حراري|Thermal Insulation
عزل مائي|Waterproofing
عزل صوتي|Acoustic Insulation
عزل رطوبة|Damp-proofing
بيتومين|Bitumen
غشاء عازل|Waterproofing Membrane
صوف صخري|Rock Wool
بوليسترين|Polystyrene
ستايروفوم|Styrofoam
إسفلت|Asphalt
دهان/بوية|Paint
طلاء|Coating
معجون|Putty
لاصق|Adhesive
سيليكون|Silicone
إضافات خرسانية|Concrete Admixtures
ألياف زجاجية|Fiberglass
# تشطيبات
تشطيب|Finishing
قصارة/طينة/لياسة|Plastering
قصارة خارجية|Render/External Plaster
دهان زيتي|Oil Paint
دهان بلاستيكي|Emulsion Paint
دهان أكريليك|Acrylic Paint
سيراميك|Ceramic Tiles
بورسلان|Porcelain
بلاط|Tiles
موزاييك|Terrazzo/Mosaic Tiles
باركيه|Parquet
أرضية خشبية|Wood Flooring
كسوة جدران|Wall Cladding
ورق جدران|Wallpaper
جبس بورد|Gypsum Board/Drywall
إضاءة مخفية|Cove Lighting/Concealed Lighting
وزرة/إزارة|Skirting Board
ترويب|Grouting
سطح عمل|Countertop
حوض|Sink
مغسلة|Washbasin
مرحاض أفرنجي|Western Toilet
دوش|Shower
بانيو|Bathtub
ديكور|Decor
# رسم ومخططات
مخطط|Plan/Drawing
مسقط أفقي|Floor Plan
مسقط موقع عام|Site Plan
مخطط عام|Master Plan/Layout
قطاع/مقطع|Section
تفصيل/تفصيلة|Detail
مخطط معماري|Architectural Drawing
مخطط إنشائي|Structural Drawing
مخطط تنفيذي|Shop Drawing/Working Drawing
مخطط ابتدائي|Schematic Drawing
مخطط الأساسات|Foundation Plan
مخطط التسليح|Reinforcement Detail
مسقط السطح|Roof Plan
مسقط السقف المستعار|Reflected Ceiling Plan
مقياس رسم/سكيل|Drawing Scale
مفتاح الرسم|Legend/Key
جدول الأبواب والنوافذ|Door and Window Schedule
جدول التسليح|Bar Bending Schedule
لوحة|Drawing Sheet
كتلة العنوان|Title Block
سهم الشمال|North Arrow
خط الكنتور|Contour Line
خط القطع|Section Line/Cut Line
ملاحظات|Notes
أبعاد|Dimensions
سماكة|Thickness
ارتفاع|Height
عرض|Width
طول|Length
عمق|Depth
مساحة|Area
مساحة البناء|Built-up Area/Footprint
منظور|Perspective
منظور خارجي|Exterior Perspective
منظور داخلي|Interior Perspective
إسقاط أيزومتري|Isometric Projection
مجسم/ماكيت|Maquette/Scale Model
مجسم ثلاثي الأبعاد|3D Model
تصيير/رندر|Rendering
اسكتش|Sketch
نمذجة معلومات البناء|Building Information Modeling (BIM)
رسم بمساعدة الحاسوب|Computer-Aided Design (CAD)
لوحة مزاجية|Mood Board
لوحة عرض|Presentation Board
# تصميم وتخطيط
تصميم معماري|Architectural Design
فكرة تصميمية/مفهوم تصميمي|Design Concept
برنامج وظيفي|Architectural Program/Design Brief
كتلة|Mass
تشكيل كتلي|Massing
تناسب|Proportion
مقياس إنساني|Human Scale
إيقاع|Rhythm
توازن|Balance
تماثل|Symmetry
تكرار|Repetition
تباين|Contrast
وحدة|Unity
تسلسل هرمي|Hierarchy
نقطة محورية|Focal Point
فراغ|Space/Void
فراغ داخلي|Interior Space
فراغ خارجي|Exterior Space
كتلة وفراغ|Mass and Void
وظيفة|Function
الشكل يتبع الوظيفة|Form Follows Function
حركة|Circulation
حركة أفقية|Horizontal Circulation
حركة عمودية|Vertical Circulation
مسار|Path
علاقات وظيفية|Functional Relationships
مخطط فقاعي|Bubble Diagram
مصفوفة علاقات|Relationship Matrix
خصوصية|Privacy
فراغ عام|Public Space
فراغ شبه عام|Semi-Public Space
فراغ خاص|Private Space
منطقة نهارية|Day Zone
منطقة ليلية|Night Zone
منطقة خدمات|Service Zone
إضاءة طبيعية|Natural Lighting/Daylighting
تهوية طبيعية|Natural Ventilation
تهوية متقاطعة|Cross Ventilation
توجيه المبنى|Building Orientation
مسار الشمس|Sun Path
تظليل|Shading
تحليل الموقع|Site Analysis
تحليل مناخي|Climate Analysis
عمارة مستدامة|Sustainable Architecture
عمارة خضراء|Green Architecture
كفاءة الطاقة|Energy Efficiency
طاقة شمسية|Solar Energy
ألواح شمسية|Solar Panels
سطح أخضر|Green Roof
جدار أخضر|Green Wall/Living Wall
كتلة حرارية|Thermal Mass
جسر حراري|Thermal Bridge
تراث|Heritage
ترميم|Restoration
إعادة تأهيل|Rehabilitation
إعادة توظيف|Adaptive Reuse
حفاظ|Conservation/Preservation
تصميم داخلي|Interior Design
عمارة داخلية|Interior Architecture
تنسيق موقع|Landscape Architecture
تخطيط عمراني|Urban Planning
تصميم حضري|Urban Design
نسيج عمراني|Urban Fabric
حي سكني|Residential Neighborhood
شارع|Street
طريق|Road
رصيف|Sidewalk/Pavement
ساحة|Plaza/Square
جسر (للعبور)|Bridge
تقاطع|Intersection
دوار|Roundabout
مساحة خضراء|Green Space
كثافة سكانية|Population Density
استعمالات الأراضي|Land Use
منطقة سكنية|Residential Zone
منطقة تجارية|Commercial Zone
منطقة صناعية|Industrial Zone
ارتداد|Setback
ارتداد أمامي|Front Setback
نسبة الإشغال|Building Coverage Ratio/Site Coverage
معامل الاستثمار|Floor Area Ratio (FAR)
مخطط تنظيمي|Zoning Plan
مخطط مساحي|Survey Plan
رخصة بناء|Building Permit
إفراز|Subdivision
قطعة أرض/قسيمة|Plot/Parcel
مبنى|Building
مبنى سكني|Residential Building
عمارة سكنية|Apartment Building
برج سكني|Residential Tower
فيلا|Villa
بيت عربي|Traditional Arab House
مبنى تجاري|Commercial Building
مبنى إداري|Office Building
مجمع|Complex
مركز تسوق|Shopping Mall
مدرسة|School
مستشفى|Hospital
جامعة|University
مسجد|Mosque
كنيسة|Church
متحف|Museum
مكتبة|Library
مسرح|Theater
فندق|Hotel
مطار|Airport
مصنع|Factory
# أنماط وعمارة
عمارة|Architecture
عمارة إسلامية|Islamic Architecture
عمارة كلاسيكية|Classical Architecture
عمارة إغريقية|Greek Architecture
عمارة رومانية|Roman Architecture
عمارة بيزنطية|Byzantine Architecture
عمارة قوطية|Gothic Architecture
عمارة باروكية|Baroque Architecture
عصر النهضة|Renaissance
عمارة أموية|Umayyad Architecture
عمارة عباسية|Abbasid Architecture
عمارة مملوكية|Mamluk Architecture
عمارة عثمانية|Ottoman Architecture
عمارة حديثة|Modern Architecture
حداثة|Modernism
ما بعد الحداثة|Postmodernism
عمارة تفكيكية|Deconstructivism
عمارة وحشية|Brutalism
عمارة عضوية|Organic Architecture
عمارة عالية التقنية|High-Tech Architecture
آرت ديكو|Art Deco
باوهاوس|Bauhaus
بساطة|Minimalism
# خدمات وتمديدات
تمديدات صحية|Plumbing
تمديدات كهربائية|Electrical Wiring
تكييف|Air Conditioning
تدفئة|Heating
تهوية|Ventilation
تبريد|Cooling
تكييف مركزي|Central Air Conditioning
مكيف سبليت|Split Unit
مجرى هواء|Air Duct
مضخة|Pump
خزان|Tank
خزان علوي|Roof Tank
خزان أرضي|Underground Tank
بيارة/حفرة فنية|Septic Tank/Cesspit
صرف صحي|Sanitary Drainage/Sewage
شبكة صرف|Drainage Network
مصرف|Drain
ميزاب|Gutter
أنبوب تصريف|Downpipe
تصريف مياه الأمطار|Stormwater Drainage
غرفة تفتيش|Manhole/Inspection Chamber
ماسورة|Pipe
محبس|Valve
سخان|Water Heater
عداد|Meter
لوحة كهرباء|Electrical Panel/Distribution Board
قاطع كهربائي|Circuit Breaker
كابل|Cable
سلك|Wire
مفتاح كهرباء|Switch
بريزة|Socket/Outlet
إنارة|Lighting
كشاف|Spotlight/Floodlight
مصباح|Lamp/Bulb
ثريا|Chandelier
تأريض|Grounding/Earthing
مانعة صواعق|Lightning Rod
مولد كهرباء|Generator
محول كهربائي|Transformer
إنذار حريق|Fire Alarm
رشاشات|Sprinklers
طفاية حريق|Fire Extinguisher
مخرج طوارئ|Emergency Exit
درج هروب|Fire Escape Stair
غرفة مضخات|Pump Room
غرفة كهرباء|Electrical Room
غرفة ميكانيك|Mechanical Room
كاميرات مراقبة|CCTV
# موقع وتنفيذ
موقع|Site
أعمال ترابية|Earthworks
تسوية|Grading/Leveling
تنظيف الموقع|Site Clearing
تحديد المحاور|Setting Out
مساح|Surveyor
جهاز توتال ستيشن|Total Station
جهاز ميزان/ليفل|Level Instrument
ميزان ماء|Spirit Level
شاقول|Plumb Bob
شريط قياس|Measuring Tape
مقاول|Contractor
مقاول من الباطن|Subcontractor
مالك/صاحب العمل|Owner/Client
استشاري|Consultant
مهندس معماري|Architect
مهندس مدني|Civil Engineer
مهندس إنشائي|Structural Engineer
مهندس ميكانيك|Mechanical Engineer
مهندس كهرباء|Electrical Engineer
مهندس موقع|Site Engineer
مهندس مشرف|Supervising Engineer
مدير مشروع|Project Manager
مخطط عمراني|Urban Planner
مصمم داخلي|Interior Designer
مهندس مناظر طبيعية|Landscape Architect
عقد (اتفاقية)|Contract
مناقصة|Tender/Bid
مواصفات فنية|Technical Specifications
جدول كميات|Bill of Quantities (BOQ)
حصر كميات|Quantity Take-off
تكلفة|Cost
ميزانية|Budget
جدول زمني|Time Schedule/Program
مخطط جانت|Gantt Chart
مرحلة|Phase/Stage
استلام أولي|Provisional Handover
سلامة مهنية|Occupational Safety
خوذة|Hard Hat
حزام أمان|Safety Harness
رافعة|Crane
رافعة برجية|Tower Crane
حفارة|Excavator
جرافة|Bulldozer
خلاطة خرسانة|Concrete Mixer
مضخة خرسانة|Concrete Pump
هزاز خرسانة|Concrete Vibrator
اختبار مكعبات|Cube Test
اختبار الهبوط|Slump Test
عينة|Sample
فحص|Inspection/Testing
ضبط الجودة|Quality Control
عيب|Defect
رطوبة|Dampness/Moisture
تزهر ملحي|Efflorescence
تسرب|Leakage
صدأ|Rust
تآكل|Corrosion
صيانة|Maintenance
هدم|Demolition
إنشاء/تشييد|Construction
بناء|Building Works
`;

  /* ------------------------------------------------------------------
     2) التطبيع (Normalization) للبحث الذكي
     ------------------------------------------------------------------ */
  function normAr(s) {
    return String(s)
      .replace(/\(.*?\)/g, ' ')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064Aa-z0-9\s]/gi, ' ')
      .toLowerCase().split(/\s+/).filter(Boolean)
      .map(w => (w.length > 3 && w.startsWith('ال')) ? w.slice(2) : w)
      .join(' ');
  }
  function normEn(s) {
    return String(s).toLowerCase().replace(/\(.*?\)/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function enKeys(s) {
    const keys = [normEn(s)];
    const m = s.match(/\(([A-Za-z0-9 ]+)\)\s*$/);
    if (m) keys.push(normEn(m[1]));
    return keys.filter(Boolean);
  }
  function arVariants(q) {
    const v = [q];
    if (q.endsWith('ات') && q.length > 4) v.push(q.slice(0, -2));
    if ((q.endsWith('ين') || q.endsWith('ون')) && q.length > 4) v.push(q.slice(0, -2));
    if (q.endsWith('ه') && q.length > 3) v.push(q.slice(0, -1));
    return [...new Set(v)];
  }
  function enVariants(q) {
    const v = [q];
    if (q.endsWith('ies') && q.length > 4) v.push(q.slice(0, -3) + 'y');
    if (q.endsWith('es') && q.length > 3) v.push(q.slice(0, -2));
    if (q.endsWith('s') && q.length > 3) v.push(q.slice(0, -1));
    return [...new Set(v)];
  }
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  /* ------------------------------------------------------------------
     3) بناء الفهرس
     ------------------------------------------------------------------ */
  const TERMS = [];
  const CATS = [];
  (function parse() {
    let cat = '';
    RAW.split('\n').forEach(line => {
      line = line.trim();
      if (!line) return;
      if (line[0] === '#') { cat = line.slice(1).trim(); if (!CATS.includes(cat)) CATS.push(cat); return; }
      const p = line.split('|');
      if (p.length < 2) return;
      const ar = p[0].split('/').map(s => s.trim()).filter(Boolean);
      const en = p[1].split('/').map(s => s.trim()).filter(Boolean);
      if (!ar.length || !en.length) return;
      TERMS.push({
        id: TERMS.length, ar, en, cat,
        arK: ar.map(normAr).filter(Boolean),
        enK: en.reduce((acc, s) => acc.concat(enKeys(s)), [])
      });
    });
  })();

  /* ------------------------------------------------------------------
     4) محرك البحث
     ------------------------------------------------------------------ */
  function detectDir(s) {
    const ar = (s.match(/[\u0600-\u06FF]/g) || []).length;
    const en = (s.match(/[A-Za-z]/g) || []).length;
    if (!ar && !en) return null;
    return ar >= en ? 'ar' : 'en';
  }
  function scoreKeys(q, keys) {
    let best = 0;
    const arabicQ = /[\u0600-\u06FF]/.test(q);
    for (const k of keys) {
      let s = 0;
      if (k === q) s = 100;
      else if (k.startsWith(q + ' ') || k.endsWith(' ' + q) || k.includes(' ' + q + ' ')) s = 85;
      else if (q.length >= 2 && k.startsWith(q)) s = 78;
      else if (q.length >= 2 && k.split(' ').some(w => w.startsWith(q))) s = 68;
      else if (q.length >= (arabicQ ? 4 : 3) && k.includes(q)) s = 55;
      else {
        const qw = q.split(' ');
        if (qw.length > 1 && qw.every(w => k.includes(w))) s = 62;
      }
      if (!s && q.length >= 4) {
        const lim = q.length >= 8 ? 2 : 1;
        const d = lev(q, k);
        if (d <= lim) s = 48 - d * 6;
        else {
          for (const w of k.split(' ')) {
            if (q.length >= 5 && w.length >= 4 && Math.abs(w.length - q.length) <= lim) {
              const dw = lev(q, w);
              if (dw <= lim) s = Math.max(s, 40 - dw * 6);
            }
          }
        }
      }
      if (s > best) best = s;
    }
    return best;
  }
  function runSearch(dir, variants) {
    const out = [];
    for (const e of TERMS) {
      const keys = dir === 'ar' ? e.arK : e.enK;
      let best = 0;
      for (const v of variants) { const s = scoreKeys(v, keys); if (s > best) best = s; }
      if (best >= 30) out.push({ e, s: best });
    }
    out.sort((a, b) => b.s - a.s || a.e.id - b.e.id);
    return out;
  }
  function search(raw) {
    const dir = detectDir(raw || '');
    const empty = { dir: dir, exact: [], related: [] };
    if (!dir) return empty;
    const q = dir === 'ar' ? normAr(raw) : normEn(raw);
    if (q.length < 2) return empty;
    let res = runSearch(dir, [q]);
    if (!res.some(x => x.s >= 95)) {
      const more = runSearch(dir, dir === 'ar' ? arVariants(q) : enVariants(q));
      const map = new Map();
      res.concat(more).forEach(x => { const p = map.get(x.e.id); if (!p || x.s > p.s) map.set(x.e.id, x); });
      res = [...map.values()].sort((a, b) => b.s - a.s || a.e.id - b.e.id);
    }
    let main = res.filter(x => x.s >= 95);
    if (!main.length) main = res.filter(x => x.s >= 85);   // كلمة كاملة داخل مصطلح أطول
    main = main.slice(0, 8);
    const used = new Set(main.map(x => x.e.id));
    const rest = res.filter(x => !used.has(x.e.id) && (main.length ? x.s >= 50 : true));
    return {
      dir: dir,
      exact: main.map(x => x.e),
      related: rest.slice(0, 10).map(x => x.e)
    };
  }

  window.HamidoTerms = { search: search, count: TERMS.length, terms: TERMS };

  /* ------------------------------------------------------------------
     5) الواجهة
     ------------------------------------------------------------------ */
  const $ = id => document.getElementById(id);
  const inputEl = $('tr-input');
  if (!inputEl) return; // لا توجد واجهة (بيئة اختبار)

  const resultsEl = $('tr-results'), dirEl = $('tr-dir'), clearEl = $('tr-clear'), goEl = $('tr-go');
  const recentEl = $('tr-recent'), examplesEl = $('tr-examples');
  const catsEl = $('tr-cats'), listEl = $('tr-list'), moreEl = $('tr-more'), countEl = $('tr-count');
  const RECENT_KEY = 'hamedo_terms_recent';
  const PAGE = 40;
  let browseCat = 'ALL', browseShown = PAGE, onlineToken = 0, debounceT = null;

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const toast = (m, t) => { if (typeof showToast === 'function') showToast(m, t || 'info'); };
  const click = () => { try { soundEngine.playClick(); } catch (e) {} };

  /* ---- أدوات مساعدة ---- */
  function copyText(text) {
    const done = () => toast('تم نسخ المصطلح: ' + text, 'success');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('تعذّر النسخ', 'error'); }
    ta.remove();
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { toast('المتصفح لا يدعم النطق الصوتي', 'error'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }
  function getRecent() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; } }
  function pushRecent(q) {
    q = q.trim(); if (!q) return;
    try {
      const list = getRecent().filter(x => x.toLowerCase() !== q.toLowerCase());
      list.unshift(q);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (e) {}
    renderRecent();
  }

  /* ---- مولّدات HTML ---- */
  function line(text, lang, opts) {
    opts = opts || {};
    const isEn = lang === 'en';
    const size = opts.big ? 'text-xl sm:text-2xl text-blue-700' : 'text-base text-slate-800';
    let h = '<div class="flex items-center gap-2 flex-wrap">';
    h += '<span dir="' + (isEn ? 'ltr' : 'rtl') + '" class="font-black ' + size + '">' + esc(text) + '</span>';
    if (opts.actions) {
      h += '<button type="button" class="tr-icon-btn" data-copy="' + esc(text) + '" title="نسخ" aria-label="نسخ"><i class="fa-regular fa-copy"></i></button>';
    }
    if (isEn && opts.speak !== false) {
      h += '<button type="button" class="tr-icon-btn" data-speak="' + esc(text) + '" title="استمع للنطق" aria-label="نطق"><i class="fa-solid fa-volume-high"></i></button>';
    }
    return h + '</div>';
  }
  function card(e, dir) {
    const fromLang = dir === 'ar' ? 'ar' : 'en', toLang = dir === 'ar' ? 'en' : 'ar';
    const from = dir === 'ar' ? e.ar : e.en, to = dir === 'ar' ? e.en : e.ar;
    return '<div class="tr-in rounded-2xl border border-blue-200 bg-white p-4 sm:p-5 shadow-sm">' +
      '<div class="flex items-center justify-between gap-2 mb-3">' +
        '<span class="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-extrabold">' + esc(e.cat) + '</span>' +
      '</div>' +
      '<div class="grid sm:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">' +
        '<div class="space-y-1.5">' +
          '<p class="text-[11px] font-extrabold text-slate-400">' + (dir === 'ar' ? 'المصطلح بالعربي' : 'المصطلح بالإنجليزي') + '</p>' +
          from.map(t => line(t, fromLang, { speak: true })).join('') +
        '</div>' +
        '<div class="hidden sm:flex w-9 h-9 rounded-full bg-blue-600 text-white items-center justify-center"><i class="fa-solid fa-arrow-left"></i></div>' +
        '<div class="sm:hidden text-center text-blue-500"><i class="fa-solid fa-arrow-down"></i></div>' +
        '<div class="space-y-2 rounded-xl bg-blue-50/70 border border-blue-100 p-3">' +
          '<p class="text-[11px] font-extrabold text-blue-500">' + (dir === 'ar' ? 'الترجمة بالإنجليزي' : 'الترجمة بالعربي') + '</p>' +
          to.map(t => line(t, toLang, { big: true, actions: true })).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function relatedRow(e, dir) {
    const from = dir === 'ar' ? e.ar : e.en, to = dir === 'ar' ? e.en : e.ar;
    const fl = dir === 'ar' ? 'rtl' : 'ltr', tl = dir === 'ar' ? 'ltr' : 'rtl';
    return '<button type="button" data-fill="' + esc(from[0]) + '" class="w-full text-right flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer">' +
      '<span dir="' + fl + '" class="font-extrabold text-slate-800 text-sm">' + esc(from.join(' / ')) + '</span>' +
      '<span dir="' + tl + '" class="font-bold text-blue-700 text-sm">' + esc(to.join(' / ')) + '</span>' +
    '</button>';
  }
  function notFound(raw, dir) {
    return '<div class="tr-in rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">' +
      '<i class="fa-solid fa-circle-question text-3xl text-amber-500 mb-2"></i>' +
      '<p class="font-black text-slate-800 mb-1">لم نجد «' + esc(raw) + '» في القاموس</p>' +
      '<p class="text-xs text-slate-600 mb-3">تأكد من الإملاء أو جرّب مرادفاً آخر، أو استخدم الترجمة الآلية (تحتاج اتصالاً بالإنترنت وقد لا تكون دقيقة معمارياً).</p>' +
      '<button type="button" data-online="1" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold cursor-pointer"><i class="fa-solid fa-globe ml-1.5"></i> جرّب الترجمة الآلية</button>' +
    '</div>';
  }
  function onlineCard(raw, tx, dir) {
    const toEn = dir === 'ar';
    return '<div class="tr-in rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">' +
      '<div class="flex items-center gap-2 mb-3 text-amber-800 text-[11px] font-extrabold"><i class="fa-solid fa-robot"></i> ترجمة آلية — غير موجودة في القاموس المعتمد، راجعها قبل الاعتماد</div>' +
      '<div class="grid sm:grid-cols-2 gap-3">' +
        '<div><p class="text-[11px] font-extrabold text-slate-400 mb-1">' + (toEn ? 'بالعربي' : 'بالإنجليزي') + '</p>' + line(raw, toEn ? 'ar' : 'en') + '</div>' +
        '<div class="rounded-xl bg-white border border-amber-200 p-3"><p class="text-[11px] font-extrabold text-amber-600 mb-1">' + (toEn ? 'بالإنجليزي' : 'بالعربي') + '</p>' + line(tx, toEn ? 'en' : 'ar', { big: true, actions: true }) + '</div>' +
      '</div></div>';
  }

  /* ---- العرض ---- */
  function setDirBadge(dir) {
    if (!dirEl) return;
    if (dir === 'ar') dirEl.innerHTML = '<i class="fa-solid fa-arrow-left"></i> عربي ← English';
    else if (dir === 'en') dirEl.innerHTML = '<i class="fa-solid fa-arrow-left"></i> English ← عربي';
    else dirEl.innerHTML = '<i class="fa-solid fa-arrows-left-right"></i> تلقائي';
    dirEl.className = 'hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap ' +
      (dir ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500');
  }
  function renderResults(raw, allowOnline) {
    const q = raw.trim();
    const r = search(q);
    setDirBadge(r.dir);
    clearEl.classList.toggle('hidden', !q); clearEl.classList.toggle('flex', !!q);
    onlineToken++;
    if (!q) { resultsEl.innerHTML = ''; return; }
    if (!r.dir) { resultsEl.innerHTML = '<p class="text-center text-sm text-slate-500">اكتب مصطلحاً بالعربية أو الإنجليزية.</p>'; return; }
    if (q.length < 2) { resultsEl.innerHTML = ''; return; }

    let html = '';
    if (r.exact.length) {
      html += '<div class="space-y-3">' + r.exact.map(e => card(e, r.dir)).join('') + '</div>';
    }
    if (r.related.length) {
      html += '<p class="mt-5 mb-2 text-xs font-extrabold text-slate-500">' + (r.exact.length ? 'مصطلحات ذات صلة' : 'هل تقصد أحد هذه المصطلحات؟') + '</p>' +
        '<div class="grid sm:grid-cols-2 gap-2">' + r.related.map(e => relatedRow(e, r.dir)).join('') + '</div>';
    }
    if (!r.exact.length && !r.related.length) html = notFound(q, r.dir);
    resultsEl.innerHTML = html;

    if (allowOnline) {
      if (r.exact.length || r.related.length) pushRecent(q);
      else doOnline(q, r.dir);
    }
  }
  async function doOnline(q, dir) {
    if (q.length > 100) { toast('النص طويل جداً للترجمة الآلية', 'error'); return; }
    const token = ++onlineToken;
    resultsEl.innerHTML = '<div class="text-center py-6 text-slate-500 text-sm font-bold"><i class="fa-solid fa-spinner fa-spin ml-2"></i> جارٍ الترجمة الآلية…</div>';
    let tx = null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=' + (dir === 'ar' ? 'ar|en' : 'en|ar');
      const res = await fetch(url, { signal: ctrl.signal });
      const j = await res.json();
      const t = (j && j.responseData && j.responseData.translatedText) || '';
      if (t && !/MYMEMORY WARNING|INVALID|QUERY LENGTH|PLEASE SELECT/i.test(t) && t.trim().toLowerCase() !== q.toLowerCase()) tx = t.trim();
    } catch (e) { tx = null; }
    clearTimeout(timer);
    if (token !== onlineToken) return; // تغيّر البحث أثناء الانتظار
    if (tx) { resultsEl.innerHTML = onlineCard(q, tx, dir); pushRecent(q); }
    else resultsEl.innerHTML = '<div class="tr-in rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center text-sm font-bold text-rose-700"><i class="fa-solid fa-triangle-exclamation ml-1.5"></i> تعذّرت الترجمة الآلية (تحقق من الاتصال بالإنترنت). جرّب مرادفاً آخر من القاموس.</div>';
  }

  function renderRecent() {
    const list = getRecent();
    if (!list.length) { recentEl.classList.add('hidden'); recentEl.classList.remove('flex'); recentEl.innerHTML = ''; return; }
    recentEl.classList.remove('hidden'); recentEl.classList.add('flex');
    recentEl.innerHTML = '<span class="text-xs font-extrabold text-slate-500">آخر بحث:</span>' +
      list.map(t => '<button type="button" data-fill="' + esc(t) + '" class="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-bold transition cursor-pointer">' + esc(t) + '</button>').join('') +
      '<button type="button" data-clear-recent="1" class="text-[11px] font-bold text-slate-400 hover:text-rose-600 cursor-pointer">مسح</button>';
  }
  function renderExamples() {
    const ex = ['جسر', 'Slab', 'أساس', 'Cantilever', 'ميدة', 'Facade', 'عزل', 'Setback'];
    examplesEl.innerHTML = ex.map(t => '<button type="button" data-fill="' + esc(t) + '" class="px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-600 hover:text-white border border-blue-200 text-blue-700 text-xs font-bold transition cursor-pointer">' + esc(t) + '</button>').join('');
  }

  /* ---- تصفّح القاموس ---- */
  function renderCats() {
    const all = ['ALL'].concat(CATS);
    catsEl.innerHTML = all.map(c => {
      const active = c === browseCat;
      return '<button type="button" data-cat="' + esc(c) + '" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ' +
        (active ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400') + '">' +
        (c === 'ALL' ? 'الكل' : esc(c)) + '</button>';
    }).join('');
  }
  function renderBrowse() {
    const items = browseCat === 'ALL' ? TERMS : TERMS.filter(t => t.cat === browseCat);
    const slice = items.slice(0, browseShown);
    listEl.innerHTML = slice.map(e =>
      '<button type="button" data-fill="' + esc(e.ar[0]) + '" class="text-right flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer">' +
        '<span class="font-extrabold text-slate-800 text-sm">' + esc(e.ar.join(' / ')) + '</span>' +
        '<span dir="ltr" class="font-bold text-blue-700 text-sm text-left">' + esc(e.en.join(' / ')) + '</span>' +
      '</button>').join('');
    moreEl.classList.toggle('hidden', items.length <= browseShown);
    moreEl.textContent = 'عرض المزيد (' + (items.length - browseShown) + ' متبقّي)';
    countEl.textContent = items.length + ' مصطلح' + (browseCat === 'ALL' ? ' في القاموس' : '');
  }

  function fill(text) {
    inputEl.value = text;
    renderResults(text, true);
    inputEl.focus({ preventScroll: true });
    const top = document.getElementById('view-terms');
    if (top) window.scrollTo({ top: Math.max(0, top.getBoundingClientRect().top + window.scrollY - 90), behavior: 'smooth' });
  }

  /* ---- الأحداث ---- */
  inputEl.addEventListener('input', () => {
    clearTimeout(debounceT);
    debounceT = setTimeout(() => renderResults(inputEl.value, false), 140);
  });
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); click(); renderResults(inputEl.value, true); }
  });
  goEl.addEventListener('click', () => { click(); renderResults(inputEl.value, true); });
  clearEl.addEventListener('click', () => { click(); inputEl.value = ''; renderResults('', false); inputEl.focus(); });

  document.getElementById('view-terms').addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.copy) { click(); copyText(t.dataset.copy); }
    else if (t.dataset.speak) { speak(t.dataset.speak); }
    else if (t.dataset.fill !== undefined) { click(); fill(t.dataset.fill); }
    else if (t.dataset.online) { click(); const q = inputEl.value.trim(); doOnline(q, detectDir(q) || 'ar'); }
    else if (t.dataset.clearRecent) { try { localStorage.removeItem(RECENT_KEY); } catch (er) {} renderRecent(); }
    else if (t.dataset.cat) { click(); browseCat = t.dataset.cat; browseShown = PAGE; renderCats(); renderBrowse(); }
  });
  moreEl.addEventListener('click', () => { click(); browseShown += PAGE; renderBrowse(); });

  // عند فتح التبويب: ضع المؤشر في خانة الكتابة (على الحاسوب فقط)
  const sec = document.getElementById('view-terms');
  new MutationObserver(() => {
    if (sec.classList.contains('active') && !(window.matchMedia && matchMedia('(pointer:coarse)').matches)) {
      setTimeout(() => inputEl.focus({ preventScroll: true }), 60);
    }
  }).observe(sec, { attributes: true, attributeFilter: ['class'] });

/* ---- اقتراح مصطلح + تحميل المصطلحات المعتمدة ---- */
(function () {
  const addBtn = $('tr-add-btn'), modal = $('tr-add-modal');
  if (!addBtn || !modal) return;
  const arIn = $('tr-add-ar'), enIn = $('tr-add-en'), catSel = $('tr-add-cat'), noteIn = $('tr-add-note');

  function closeModal() { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  function openModal() {
    catSel.innerHTML = CATS.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') + '<option value="أخرى">أخرى</option>';
    const q = inputEl.value.trim(), dir = detectDir(q);
    arIn.value = dir === 'ar' ? q : '';
    enIn.value = dir === 'en' ? q : '';
    noteIn.value = '';
    modal.classList.remove('hidden'); modal.classList.add('flex');
    click();
  }

  addBtn.addEventListener('click', openModal);
  $('tr-add-close').addEventListener('click', closeModal);
  $('tr-add-cancel').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  const submitSuggestionBtn = $('tr-add-submit');
  submitSuggestionBtn.addEventListener('click', async () => {
    const ar = arIn.value.trim(), en = enIn.value.trim();
    if (!ar || !en) { toast('اكتب المصطلح بالعربي والإنجليزي', 'error'); return; }
    if (ar.length > 120 || en.length > 120) {
      toast('المصطلح طويل جداً؛ الحد الأقصى 120 حرفاً لكل حقل', 'error');
      return;
    }

    const originalButtonHTML = submitSuggestionBtn.innerHTML;
    if (submitSuggestionBtn.disabled) return;
    submitSuggestionBtn.disabled = true;
    submitSuggestionBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin ml-1.5"></i> جارٍ الإرسال...';

    try {
      await whenFirebase();
      const u = window.auth && window.auth.currentUser;
      if (!u) {
        toast('انتهت جلسة الدخول. سجّل دخولك ثم أعد إرسال المقترح.', 'error');
        return;
      }
      if (!u.emailVerified) {
        toast('تحقق من بريدك الإلكتروني أولاً ثم سجّل الدخول مجدداً.', 'error');
        return;
      }

      // Refresh the Firebase ID token so Firestore receives the latest
      // email_verified claim after the user verifies their email address.
      const tokenResult = await u.getIdTokenResult(true);
      if (tokenResult.claims.email_verified !== true) {
        toast('Firebase لم يحدّث حالة توثيق البريد بعد. سجّل الخروج ثم الدخول مجدداً وحاول مرة أخرى.', 'error');
        return;
      }

      const { addDoc, collection, serverTimestamp } = window.fb;
      await addDoc(collection(window.db, 'termSuggestions'), {
        ar,
        en,
        cat: catSel.value || 'أخرى',
        note: noteIn.value.trim(),
        status: 'pending',
        byName: (AppState.currentUser && AppState.currentUser.name) || u.displayName || '',
        byEmail: u.email || '',
        byUid: u.uid,
        createdAt: serverTimestamp()
      });
      closeModal();
      toast('شكراً! أُرسل الاقتراح للمراجعة', 'success');
    } catch (err) {
      console.error('Hamido term suggestion submission failed:', err);
      const code = String((err && err.code) || (err && err.message) || 'unknown').toLowerCase();
      let message = 'تعذّر إرسال المقترح. افتح أدوات المطوّر لمعرفة التفاصيل.';
      if (code.includes('permission-denied')) {
        message = 'Firestore رفض حفظ المقترح (permission-denied). انشر قواعد firestore-v3.rules على مشروع ask-hamido وقاعدة (default)، ثم حدّث الصفحة.';
      } else if (code.includes('unauthenticated')) {
        message = 'Firebase لا يتعرّف على جلسة الدخول. سجّل الخروج ثم الدخول مجدداً.';
      } else if (code.includes('unavailable') || code.includes('network-request-failed') || code.includes('deadline-exceeded')) {
        message = 'تعذّر الوصول إلى Firebase بسبب الاتصال. تحقق من الإنترنت وحاول مجدداً.';
      } else if (code.includes('firebase-init-timeout') || code.includes('firebase-init-failed')) {
        message = 'لم يتم تحميل Firebase. تحقق من تحميل مكتبات Firebase ومن تشغيل الموقع عبر استضافة أو localhost.';
      } else if (code.includes('failed-precondition')) {
        message = 'إعداد Firestore غير مكتمل. راجع إعداد قاعدة البيانات في Firebase Console.';
      }
      toast(message, 'error');
    } finally {
      submitSuggestionBtn.disabled = false;
      submitSuggestionBtn.innerHTML = originalButtonHTML;
    }
  });

  async function loadApprovedTerms() {
    try {
      await whenFirebase();
      const { getDocs, collection } = window.fb;
      const snap = await getDocs(collection(window.db, 'approvedTerms'));
      let added = 0;
      snap.forEach(d => {
        const t = d.data();
        const ar = String(t.ar || '').split('/').map(s => s.trim()).filter(Boolean);
        const en = String(t.en || '').split('/').map(s => s.trim()).filter(Boolean);
        if (!ar.length || !en.length) return;
        if (TERMS.some(x => x.ar[0] === ar[0] && x.en[0] === en[0])) return;
        const cat = t.cat || 'أخرى';
        if (!CATS.includes(cat)) CATS.push(cat);
        TERMS.push({
          id: TERMS.length, ar, en, cat,
          arK: ar.map(normAr).filter(Boolean),
          enK: en.reduce((acc, s) => acc.concat(enKeys(s)), [])
        });
        added++;
      });
      if (added) { renderCats(); renderBrowse(); }
    } catch (e) { /* القاموس الأساسي يبقى شغال حتى بدون اتصال */ }
  }

  loadApprovedTerms();
  new MutationObserver(() => {
    if ($('view-terms').classList.contains('active')) loadApprovedTerms();
  }).observe($('view-terms'), { attributes: true, attributeFilter: ['class'] });
})();

  renderExamples(); renderRecent(); renderCats(); renderBrowse();
})();
