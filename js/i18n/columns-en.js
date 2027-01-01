// English text for the column articles in js/data.js (COLUMN_ARTICLES), keyed
// by article id. Mirrors the structure of the Japanese source: title, lead and
// sections[{ h, b }]. The generated HTML stays Japanese (SEO); js/pages/
// column-article.js and column.js swap this in when the visitor picks English.
// Keep the section count in step with COLUMN_ARTICLES — a missing entry just
// falls back to the Japanese text.
export const COLUMN_EN = {
  nagoya: {
    survey: {
      finding: 'had a marriage profile photo taken at a specialist or local studio. The survey was not specific to Nagoya.',
      tip: 'Decide which shots you need, then budget for taking them yourself, asking a friend or booking a photographer.',
    },
    links: { 0: "Compare five photo services in Nagoya", 1: "See the best seasonal photo spots in Nagoya", 2: "See shoots, prices and meeting points in Nagoya" },
    imageAlt: "Illustration: with Nagoya Castle in the background, a man smiles naturally in dappled sunlight as a photographer takes his picture, leaving selfies behind",
    title: 'Getting Dating-App Photos Taken in Nagoya? Time to Retire the Selfie',
    lead: 'Sakae, Osu, Nagoya Castle: Nagoya has photogenic spots within walking distance of each other, which makes it a surprisingly good city for profile shoots. Here is how to get photos for your dating-app profile in Nagoya, compared on cost and time.',
    sections: [
      {
        h: 'Three Ways to Get Photos Done in Nagoya',
        b: 'Start with your phone if you’re on a budget. Studios offer controlled lighting and backgrounds, while outdoor photographers can include the city or greenery. Ask for the total cost including digital files.',
      },
      {
        h: 'Why Outdoor Shoots Suit Dating Apps',
        b: 'What people like in a main dating-app photo is not a polished studio shot but one that looks like it was taken naturally on a day off. With the streets of Sakae or the greenery of Tsurumai Park behind you, you come across as both clean-cut and approachable.',
      },
      {
        h: 'A 45-minute session in Nagoya or Gifu',
        b: 'PhotoMatch offers 45-minute sessions in Nagoya and Gifu. Daytime meeting points in Nagoya change with the seasons. Sessions from 5 pm meet in Sakae. Delivery is usually within three business days.',
      },
    ],
  },
  'howto-men': {
    survey: {
      finding: 'of women named the face photo among the first things they check on a man’s profile. They could choose up to three items.',
      tip: 'Compare thumbnails on your phone. Which one makes it easy to see your eyes and smile?',
    },
    links: { 1: "Read how to combine main and sub photos", 2: "See photogenic spots in Nagoya" },
    imageAlt: "Illustration: a man in a white shirt smiles naturally, surrounded by three photo cards (a smiling close-up, a full-body shot and a caf\u00e9 shot) with hearts piling up as likes",
    title: 'How to Take Photos That Get Men Noticed on Dating Apps [Save This]',
    lead: 'Which picture should you put first? Start with a portrait that shows your expression, then add a glimpse of your weekend.',
    sections: [
      {
        h: 'Show a natural smile and a well-groomed look',
        b: 'The main photo sets the first impression, and the rule is an upper-body, front-facing shot with a natural smile. How you lift the corners of your mouth without showing too many teeth, and how you balance looking at the camera with looking away, change the impression a lot. Avoid photos where sunglasses or a hat hide your face, and photos that are heavily edited.',
      },
      {
        h: 'Use Sub Photos to Show Everyday Life and a Touch of the Unexpected',
        b: 'Even if your main photo makes a good impression, a set of sub photos that are all selfies leaves people uneasy. It works best to convey your personality from several angles: a full-length shot in casual clothes, a hobby or outdoor scene, a shot from behind or in profile.',
      },
      {
        h: 'Use light and background to frame your face',
        b: 'Overcast skies give you soft light. In the evening, turn toward the light enough to keep your eyes out of shadow. A few steps to one side can take signs and passersby out of the frame.',
      },
    ],
  },
  'no-match': {
    survey: {
      finding: 'of women cited unkempt hair as something they would avoid in a marriage profile photo. It was the most common answer among women.',
      tip: 'Compare your main photo options on your phone. Check for stray tufts of hair and make sure your eyes are visible.',
    },
    links: { 0: "Compare selfies and photos taken by others", 1: "Read how many photos to post and how to combine them", 2: "Read how to choose clean-cut outfits" },
    imageAlt: "Illustration: a man puzzles over his phone on a park bench; a dark selfie, a distant shot and a group photo get an \u00d7, a smiling close-up gets a heart, and a five-point checklist floats above",
    title: 'Not Getting Matches on Dating Apps? Your Photos May Be the Cause: 5 Things to Check',
    lead: 'Logging in every day with little luck? Here are five things you can check in your profile photos.',
    sections: [
      {
        h: '1. Is Your Main Photo a Selfie?',
        b: 'If holding your phone makes you tense up, set it farther away and use the timer. Compare your expression with a shot a friend took while you were chatting.',
      },
      {
        h: '2. Can Your Face Be Seen Clearly? / 3. Do You Have Only One Photo?',
        b: 'Photos that are dark, far away or heavily edited do not convey your face and get passed over. And with only one photo there is not enough information, which makes people uneasy. Aim for 3 to 5 photos with varied expressions and settings.',
      },
      {
        h: '4. Does It Convey a Clean-Cut Look? / 5. Is There a Full-Body Photo?',
        b: 'A "clean-cut" impression is judged from everything: clothing, hairstyle, even the lived-in feel of the background. Without a full-body photo, people may suspect you are hiding your build. Including one full-length shot in casual clothes works well.',
      },
    ],
  },
  selfie: {
    survey: {
      finding: 'took their own profile photo with a phone or digital camera. The question did not distinguish handheld shots from timer shots.',
      tip: 'Compare a shot at arm’s length with a timed shot taken from farther away. Look at how the distance changes your features.',
    },
    links: { 1: "Take a photo when no one is around to help", 2: "Read how pro photos avoid looking overdone" },
    imageAlt: "Illustration: on the left, a stiff selfie taken from below in a dim room; on the right, the same man laughing naturally in a sunny park as someone else photographs him",
    title: 'Selfies and Photos Taken by Others | Distance, Angle and Background',
    lead: 'If your selfie looks different from what you see in the mirror, try changing your camera position. Here are some ideas for shooting on your own or with a friend.',
    sections: [
      {
        h: 'Three things to check in a handheld selfie',
        b: 'Features closer to the lens can look larger in a close selfie. A low angle can change the shape of your jawline in the photo. Place the phone at eye level and check the background for distractions.',
      },
      {
        h: 'Photos by Others Capture Your Objective Appeal',
        b: 'Shot from a little farther away, a photo taken by someone else shows natural facial proportions and conveys your overall balance and atmosphere. A photo taken from a third party\'s point of view puts the viewer at ease.',
      },
      {
        h: 'A Pro Can Make It Look Natural, Too',
        b: 'Because the photographer guides your expression and poses, you get a natural shot without the "trying hard" look. Not over-produced, yet polished: you can aim for that fine line.',
      },
    ],
  },
  outfit: {
    survey: {
      finding: 'of women cited clothing that looked unkempt as something they would avoid in a marriage profile photo.',
      tip: 'Try sitting down in the outfit. Check how the collar sits and whether the fabric pulls at the waist.',
    },
    links: { 2: "Read about first-date outfits and your photos" },
    imageAlt: "Illustration: a flat-lay of a white shirt, navy knit sweater, beige chinos, white sneakers, a watch and a leather bag, with white, navy and beige swatches ticked off",
    title: 'What to Wear in Dating-App Photos: Colors and Choices That Look Clean-Cut',
    lead: 'Clothing changes the impression of a photo a great deal. Here are the colors and silhouettes that make a good impression on a dating-app profile, and the items to avoid.',
    sections: [
      {
        h: 'Start with White, Navy, and Beige',
        b: 'Light, solid colors make skin look good and convey a clean-cut look. A white shirt or a navy knit is a safe choice that suits almost everyone. Avoid loud patterns and all-black outfits, which tend to make your complexion look dull.',
      },
      {
        h: 'Fit: Just Right, or Slightly Roomy',
        b: 'Too oversized hurts the clean-cut look, and too tight looks cramped. A silhouette that fits your body makes a good impression. Bring one or two changes of clothes to the shoot and you can get shots with different impressions.',
      },
      {
        h: 'Use Accessories to Hint at Your Personality',
        b: 'Understated items like a watch or glasses are an effective way to show individuality. But do not overdo it. When in doubt, go simple.',
      },
    ],
  },
  pairs: {
    survey: {
      finding: 'of women on Bridal Net selected the face photo as one of up to three things they check first on a man’s profile. This was not a Pairs survey.',
      tip: 'For your Pairs profile, preview a small thumbnail and see if your face stands out from the background.',
    },
    links: { 0: "Read which photos suit each type of app", 2: "Read how to choose sub photos and how many" },
    imageAlt: "Illustration: a woman in a caf\u00e9 scrolls a grid of profile photos on her phone; one smiling photo glows and catches her eye, with a stopwatch icon for the split-second first impression",
    title: 'Choosing a Main Photo for Pairs | Compare Expressions and Backgrounds',
    lead: 'Choosing between similar photos for Pairs? Compare your options and use supporting photos to show more of your personality.',
    sections: [
      {
        h: 'Check your expression at thumbnail size',
        b: 'Compare a few photos side by side in your phone’s gallery. Choose one where you can see your smile, then zoom in to check the focus.',
      },
      {
        h: 'Typical Main Photos to Avoid',
        b: 'Group photos with friends (no one can tell which one is you), over-the-top photo-editing apps, dark or distant photos, and expressionless ID-photo-style shots. All of these tend to get swiped past.',
      },
      {
        h: 'Design the Main and Sub Photos as One Set',
        b: 'The main photo draws people in, and the sub photos fill in your personality. A pro shoot\'s strength is that you can prepare this whole flow in a single session. You can reuse the photos across several apps such as Pairs, With, and Omiai.',
      },
    ],
  },
  price: {
    survey: {
      finding: 'had a friend or acquaintance take their marriage profile photo with a phone or digital camera. The question did not ask whether they paid for it.',
      tip: 'If a friend can take a full-length shot, you can narrow your search to quotes for the portrait you still need.',
    },
    imageAlt: 'Illustration: a man compares a studio shoot (many coins) with an outdoor shoot (fewer coins, with a check mark) and picks the outdoor one',
    title: 'Affordable Dating Photos in Nagoya | What Fits Your Budget?',
    lead: 'Have ¥10,000 to spend on profile photos? Here’s how the numbers work out in Nagoya, from taking your own photos to booking a phone or camera shoot.',
    sections: [
      { h: 'Start with the phone you own for no session fee', b: 'If you have a recent full-length photo, add a clear portrait. Set your phone near a window and try a few shots on a timer. You can also swap photos with a friend on your next outing.', link: 'See where to place your phone' },
      { h: 'On an ¥8,000 budget, count the trip too', b: 'PhotoMatch’s Smartphone plan costs ¥7,800 including tax for 45 minutes and 20 photos. That leaves ¥200. A hypothetical ¥600 return fare brings the total to ¥8,400, so check whether the meeting point is on your usual route.', link: 'See Nagoya meeting points' },
      {
        h: 'With ¥10,000, compare both options',
        table: [
          ['Device', 'Tax incl.', 'With ¥600 fare'],
          ['Phone', '¥7,800', '¥8,400'],
          ['Camera', '¥9,800', '¥10,400'],
        ],
        b: 'Standard includes 45 minutes and 20 camera photos for ¥9,800 including tax. The same ¥600 fare brings that to ¥10,400. The Smartphone plan would leave you ¥1,600 after travel.', link: 'Compare phone and camera portraits',
      },
      { h: 'Check requirements for a matchmaking agency', b: 'Ask the agency about the background, image size and framing first. When requesting a studio quote, check if it includes digital files, hair and makeup. Explain how you will use the photo and ask for the total.' },
      { h: 'Make a short shot list', b: 'If you need both a main portrait and a full-length shot, tell your photographer beforehand. Review the photos you already have to see what’s missing. Check PhotoMatch for available times and plans.', link: 'See available slots' },
    ],
  },
  gifu: {
    survey: {
      finding: 'of women ranked a pleasant overall impression first when viewing a potential partner’s photo. It was the most common answer nationwide among women surveyed.',
      tip: 'Try including the street in Kawaramachi or walking through Shimizu Green Park. Consider how the setting works with your outfit.',
    },
    imageAlt: "Illustration: a woman is photographed against the old townhouses of Kawaramachi and the Nagara River in Gifu, with Mt. Kinka and Gifu Castle in the distance",
    title: 'Getting Dating-App Photos Taken in Gifu? Seasonal Spots from Kawaramachi to Shimizu Ryokuchi',
    lead: 'For profile photos in Gifu, the appeal is its calm locations — the old streets of Kawaramachi, green spaces near the station — that feel different from Nagoya. Here are our seasonal picks and how a shoot works.',
    sections: [
      { h: 'Gifu Makes Calm, Natural Shots Easy', b: 'Compared with downtown Nagoya, the area around Gifu Station has a more relaxed flow of people, so it is easy to focus on the shoot without worrying about onlookers. Old streets, green spaces and city streets give plenty of variety. A soft, not-too-urban look comes across as approachable — ideal for a main dating-app photo.' },
      { h: 'Spring: Around Kawaramachi Hiroba', b: 'This area brings together the old streets of Kawaramachi, the Japan-China Friendship Garden and Gifu Park. Lattice-fronted townhouses and garden greenery make for calm, soft photos, and spring adds fresh leaves and flowers for a seasonal feel. About 15 minutes by bus from Gifu Station (¥250).' },
      { h: 'Summer: Around Gifu City Hall & Media Cosmos', b: 'Plenty of shade, plus terraces and cafés to cool off on hot days. Heat and glare can make your face tense in summer, but here you can take breaks in the shade and keep a fresh expression. Natural light filtered through greenery flatters the skin. About 15 minutes by bus from Gifu Station (¥250).' },
      { h: 'Autumn: Shimizu Ryokuchi / Winter: Around Gifu Station', b: 'Shimizu Ryokuchi is a green strip along a stream, about 5 minutes on foot from Gifu Station — trees and water set a calm autumn mood. In winter or when the weather looks iffy, head to the station area: indoor shots at the ACTIVE G shopping complex, illuminated night views, cafés and city streets, whatever the weather.' },
      { h: 'A Seasonal Meeting Point, a 45-Minute Shoot', b: 'In the Gifu area, PhotoMatch meets at the spot above for the season of your shoot date (Kawaramachi Hiroba in spring, Media Cosmos in summer, Shimizu Ryokuchi in autumn, Gifu Station South Exit in winter; shoots from 5:00 pm meet at Gifu Station South Exit). It takes 45 minutes, prices start at ¥7,800 (tax incl.), and photos are usually delivered within 3 business days.', link: 'More about shooting in Gifu' },
    ],
  },
  'nagoya-spots': {
    survey: {
      finding: 'wanted people to like them for their personality. The question did not ask about preferred photo locations.',
      tip: 'If you like walks in nature, try a leafy path. If you prefer exploring the city, try a side street in Sakae.',
    },
    links: { 0: "Read how to get photos in Nagoya, and the costs" },
    imageAlt: "Illustration: four seasonal shoots in Nagoya: spring cherry blossoms, summer waterfront, autumn ginkgo trees by the castle, and winter lights around the TV tower",
    title: 'Photogenic Spots in Nagoya: Where to Take Profile Photos, Season by Season',
    lead: 'The background you choose changes how your dating-app profile photo comes across. Here are spots in Nagoya that suit profile photos, organized by season.',
    sections: [
      { h: 'What Makes a Good Spot for Profile Photos', b: 'Three things: (1) an uncluttered background that lets you stand out, (2) natural light that flatters the skin, and (3) a seasonal feel or atmosphere that gives people something to talk about. On dating apps, places that look like "somewhere I went on a day off" work better than famous landmarks themselves.' },
      { h: 'Spring: Shonai Ryokuchi Park', b: 'A park with wide lawns and seasonal flowers. In spring, cherry blossoms and fresh greenery make for bright, open photos. It is easy to get both main and sub photos here — full-length shots on the lawn, soft expressions in the shade of the trees.' },
      { h: 'Summer: Garden Pier Rinko Ryokuen', b: 'The open feel of the harbor, with the sea and sky spreading out before you. The waterfront and green plazas give a fresh, healthy look. By choosing the time of day, you can avoid the glare of strong summer sun and get a natural expression.' },
      { h: 'Autumn: Meijo Park / Winter: Around Sakae Station', b: 'Meijo Park offers trees, lawns and Ofuke Pond for calm photos with natural depth; autumn colors add a mature, gentle mood. In winter, head to Sakae. Blue sky and the TV tower by day, city and shop lights after dark — both give an urban, polished look, and night street snaps make great sub photos.' },
      { h: 'One Location per Season', b: 'In the Nagoya area, PhotoMatch shoots at the spot for the season of your shoot date (spring: Shonai Ryokuchi Park, summer: Garden Pier Rinko Ryokuen, autumn: Meijo Park, winter: around Sakae Station). The meeting point changes with the season too: the Green Plaza entrance at Shonai Ryokuchi Park in spring, the FamilyMart Nagoya-ko store in summer, and in front of Oasis 21 in Sakae in autumn, winter and for shoots from 5:00 pm. Let us know the look you want, such as "fresh" or "calm," in the counseling sheet after booking.', link: 'More about shooting in Nagoya' },
    ],
  },
  'main-sub': {
    survey: {
      finding: 'said the other person’s personality mattered when deciding whether to send a like.',
      tip: 'Give each photo a job. A full outfit or a favorite activity adds something a second close-up might miss.',
    },
    links: { 0: "Compare phone and camera portraits", 3: "Read the five checks for photos that do not match" },
    imageAlt: "Illustration: photo cards on a wooden table, with a large smiling main photo in the center and four sub photos (full-body, cooking, caf\u00e9, strolling) connected by dotted lines",
    title: 'Main Photo vs. Sub Photos on Dating Apps: How Many, and Which Ones?',
    lead: 'You may put effort into your main photo but pick your sub photos almost at random. Each has its own role. Here is how many photos to post and how to combine them.',
    sections: [
      { h: 'The Main Photo Is the Door; Sub Photos Are What Is Inside', b: 'Your main photo is the "door" people see in search results and recommendations: your face clearly visible, bright, with a natural smile. Sub photos are what people check after opening your profile to see what you are like — your overall look, how you spend your days off, a range of expressions — filling in what the main photo cannot.' },
      { h: 'Aim for 3 to 5 Photos', b: 'With just one photo there is too little information, and people hesitate. On the other hand, a row of similar photos actually weakens the impression. Aim for one main photo plus 2–4 sub photos, each telling the viewer something different.' },
      { h: 'Sample Sub-Photo Combinations', b: '(1) A full-length shot in casual clothes (shows your build and style), (2) a profile or looking-away shot (shows your natural side), (3) a shot with a hobby or favorite place (a conversation starter), (4) a shot with a different outfit or location (shows another side of you). Picking from these four gives a well-balanced profile.' },
      { h: 'Sub Photos to Avoid', b: 'Avoid a profile full of group shots where no one can tell which person is you, heavily edited photos, photos from years ago, and photos where your face is too small to see. Photos of only food or scenery also reduce the information about you if there are too many — keep it to one at most and center your profile on photos of you.' },
      { h: 'Get Your Main and Sub Photos in One Shoot', b: 'Preparing main and sub photos on separate days is a hassle. A PhotoMatch shoot takes 45 minutes, changing location, angle and expression as we go, and the Standard plan delivers 20 photos. You can choose your main and sub photos from them, so you get a consistent profile in one go.', link: 'Check availability' },
    ],
  },
  'camera-shy': {
    survey: {
      finding: 'of women cited a gloomy expression as something they would avoid in a marriage profile photo.',
      tip: 'If you feel tense, chat about your favorite food and ask the photographer to catch the smile at the end of the story.',
    },
    links: { 0: "Get natural photos with a professional" },
    imageAlt: "Illustration: a shy woman laughs with her hand over her mouth while a friendly photographer chats with her, the tension melting away",
    title: 'Not Comfortable in Front of the Camera? What Happens on the Day, and Tips for a Natural Smile',
    lead: '"I hate having my photo taken." "My smile looks forced." If that sounds like you, a pro shoot is especially worth it. Here is how the day goes and how to look natural on camera.',
    sections: [
      { h: 'The Less You Like Photos, the More a Pro Helps', b: 'Most camera shyness comes from not knowing where to stand or what face to make. In a pro shoot, the photographer guides your position, pose and gaze one step at a time. You do not have to figure anything out, so you can focus on your expression.' },
      { h: 'How the Day Goes', b: 'After booking, you can tell us the look you want and anything you are self-conscious about in the counseling sheet. On the day, we meet at the meeting point, confirm the image you have in mind, and start shooting. The shoot takes 45 minutes and you are free to go when it ends. Photos usually arrive within 3 business days, so you can pick your main and sub photos once you see them.' },
      { h: 'Tips for a Natural Smile', b: 'Expressions that come out during conversation look more natural than a smile made on command, so we recommend chatting with the photographer while shooting. Breathing out before lifting the corners of your mouth, walking while being photographed, and including shots looking away from the camera also help loosen up a stiff expression.' },
      { h: 'Getting Ready the Day Before and On the Day', b: 'Get a good night\'s sleep to avoid puffiness. On the day, tidy your hair and wear clean, everyday clothes. Bring one or two changes of clothes for shots with a different feel, plus small items like lip balm or hand cream to freshen up.' },
      { h: 'It Is Fine to Be Nervous', b: 'Everyone is nervous at the start of a shoot. After a few minutes, most people get used to it and their expression softens. Photographers have seen plenty of nervous clients — just tell them up front that you are not comfortable with photos, and they will go at your pace.', link: 'Meeting points and what to expect on the day' },
    ],
  },
  'app-types': {
    survey: {
      finding: 'selected views on marriage as something they wanted to learn from a profile. Members could select multiple answers.',
      tip: 'If marriage is on your mind, describe a weekend you’d like to share and add a photo that brings it to life.',
    },
    links: { 3: "Read more about choosing photos for Tapple" },
    imageAlt: "Illustration: five smartphones show the same man in different profile photos (shirt, white tee, close-up, caf\u00e9, jacket), showing that each type of app suits a different photo",
    title: 'Dating Apps by Type: What Each Kind of App Favors, and the Profile Photos That Fit',
    lead: 'The same photo can do well on one app and poorly on another, because users come with different goals and browse profiles in different ways. We sort dating apps into five types and explain the tendencies of each and the photos that suit them.',
    sections: [
      { h: 'Each App Type Looks at Something Different First', b: 'Apps differ mainly in what users are looking for (a serious relationship or something casual) and how people browse (a list of profiles or swiping one by one). On apps with serious users, "Do they seem sincere?" matters most; on swipe apps, "Does the photo make an impression at a glance?" The basics are the same everywhere: your face clearly visible, a bright look, a natural smile and a clean appearance. Adjusting your main and sub photos to the app type gets you better results on top of that.' },
      { h: '1. Marriage-minded apps (Omiai, Zexy Enmusubi, etc.): Sincerity and a clean look', b: 'Many users here are looking for a serious relationship with marriage in mind. For your main photo, choose a bright shot with your face clearly visible and calm clothing. Adding one sub photo in a jacket or collared shirt conveys sincerity, and natural shots of how you spend your days off help people picture time together. Go easy on unusual photos, heavy editing and drinking-party shots.' },
      { h: '2. All-round apps (Pairs, etc.): A bright first impression and sub photos that spark conversation', b: 'These apps have many users across a wide range of ages and goals. To stand out among all the profiles, pick a main photo with a bright background where your expression is easy to see. Once someone opens your profile, your sub photos show your personality. Shots of your hobbies or favorite places link to shared topics (such as Communities on Pairs) and give people a reason to message you.' },
      { h: '3. Swipe apps (Tapple, Tinder, Bumble, etc.): One photo that says it all', b: 'Your photo fills the screen and people decide, one profile at a time, whether to like or skip. Decisions take a split second, so photos carry a lot of weight. Use a bright main photo with your face fairly large and an uncluttered background. Put a full-body shot and photos of your hobbies or outings next, so your personality comes across as people swipe. Tapple is built around meeting through hobbies, and on Bumble women send the first message, so photos that show your hobbies and a soft, approachable expression work well.' },
      { h: '4. Values-based apps (with, etc.): A natural look that shows who you are', b: 'These apps focus on meeting through personality tests and shared values, so photos that match the tone of your profile text make a good impression. Rather than a heavily staged shot, choose photos that show the real you: a natural smile, a profile view or a shot looking away from the camera. Photos of your hobbies help people feel that your values are close to theirs.' },
      { h: '5. Screened, high-status apps (Tokyo Calendar Date, etc.): Polish and photo quality', b: 'On apps with an entry screening, your photos affect both the screening and the matches that follow. Smart clothing and a calm backdrop such as a clean street or a hotel lounge convey polish. Avoid selfies and grainy photos; use well-lit, well-composed shots.' },
      { h: 'Cheat Sheet: The Main Photo for Each Type', b: 'Marriage-minded = sincerity and a clean look (calm clothing) / All-round = a bright first impression (expression easy to see) / Swipe = makes an impression at a glance (face fairly large, uncluttered background) / Values-based = natural (your real expression) / Screened, high-status = polish (smart clothing and backdrop). On every app, the basic set is one main photo plus two to four sub photos that each show something different.', link: 'Read how to choose main and sub photos' },
      { h: 'Using Several Apps? Shoot Two Styles', b: 'If you use more than one app, it helps to shoot two styles: smart (a jacket or collared shirt) and casual (a knit or T-shirt). Use the smart one as your main photo on marriage-minded or screened apps, and the casual one on swipe or values-based apps. A PhotoMatch shoot takes 45 minutes, and if you bring one change of clothes you can get both. You can choose the apps you use on the counseling sheet after booking, so let us know in advance. If you can\'t decide which photo to use as your main one, the Opposite-Gender Staff Pick option has a staff member of the opposite gender choose your three most appealing photos.', link: 'See available slots' },
    ],
  },
  'photo-gap': {
    survey: {
      finding: 'had met someone who made a somewhat or much worse impression in person than in their photo. The survey did not establish whether editing caused the difference.',
      tip: 'Include a recent picture with your current haircut or glasses so your date can recognize you.',
    },
    links: { 2: "Read how to combine main and sub photos" },
    imageAlt: 'Illustration: at a café, a woman smiles in relief as a man arrives looking just like the smiling profile photo on her phone',
    title: 'Worried You Look Different from Your Photos? How to Choose Dating-App Photos with No Gap',
    lead: '"What if they think I look different from my photos?" "Should I use my most flattering shot?" These are common dating-app worries. Here is how to think about photos so your first date is not a letdown.',
    sections: [
      { h: 'The Gap Comes from Over-Edited Photos', b: 'Photos with heavily edited skin or face shape, photos from years ago, or a profile built on one "miracle shot" tend to cause that "Huh?" moment when you meet. You may still match, but it can stop things from moving to a second date.' },
      { h: 'Aim for "the usual you, on your best day"', b: 'The goal is not to look better than you are, but to make your real strengths come across. A photo taken in good light, with a natural smile and clean-cut clothes, reassures people when they meet you: "They are just like their photos."' },
      { h: 'Add Real Information with Sub Photos', b: 'Alongside your main photo, adding a full-body shot, a profile view or a natural expression gives a clearer sense of your build and vibe, so the gap when you meet is smaller. One main photo plus two to four sub photos is a good guide.' },
      { h: 'How You Are Photographed Matters More than Editing', b: 'Light, background and expression change how the same person comes across. PhotoMatch shoots use natural light and expressions that come out during conversation, not heavy editing. In 45 minutes in Nagoya or Gifu, you get your main and sub photos in one go. Go to your date looking just like your photos.', link: 'See available slots' },
    ],
  },
  'first-date-outfit': {
    survey: {
      finding: 'of women cited wrinkled, stretched or stained clothes as a sign of poor grooming on a first date.',
      tip: 'Try your jacket with the hairstyle you plan to wear and see how the collar frames your face.',
    },
    links: { 0: "Read which colors and fits look best in photos", 1: "See the best areas in Nagoya for a first date" },
    imageAlt: 'Illustration: before a first date, a man by a mirror holds up a navy knit sweater and a white shirt, deciding what to wear, with beige chinos and white sneakers on the bed',
    title: 'What to Wear on a First Dating-App Date: Clean-Cut Outfits and Their Surprising Link to Your Photos',
    lead: '"I do not know what to wear on a first date" is a very common worry. Here are the basics of an outfit that makes a good impression, and why it helps to match your profile photos.',
    sections: [
      { h: 'Start with Cleanliness and Fit', b: 'Before style comes a clean look: clothes without wrinkles or pilling, clean shoes, and tidy hair and nails. Choose clothes that fit your body, centered on light solid colors like white, navy and beige, which tend to go down well with everyone.' },
      { h: 'Match the Place', b: 'A first date is typically one to two hours over tea at a café. Smart casual (a collared shirt or knit with neat trousers) fits in at a café or on a walk around town. Avoid outfits that look like you tried too hard, or ones so relaxed they look like loungewear.' },
      { h: 'Go with the Same Vibe as Your Profile Photos', b: 'Surprisingly important is matching the impression of your profile photos. If your outfit is far from your photos, the other person is more likely to feel you look different. Wear clothes in the same style as your photos and they will feel reassured, and the conversation starts more smoothly.' },
      { h: 'Get Photographed in Your Date Outfit', b: 'For a PhotoMatch shoot, we recommend wearing smart clothes you could wear on a first date. Bring one or two changes of clothes and you can get shots with different looks, too. If you are unsure what to wear, you can ask on the counseling sheet after booking.', link: 'See available slots' },
    ],
  },
  'message-continue': {
    survey: {
      finding: 'said messaging felt enjoyable when the conversation flowed at a good pace.',
      tip: 'Ask one question and share a small detail about yourself to give the other person an easy starting point.',
    },
    links: { 1: "Read how to write a self-introduction that keeps conversations going", 2: "Read how to choose sub photos that spark conversation" },
    imageAlt: "Illustration: a man on a sofa looks at a chat on his phone; topic icons such as coffee, a camera, mountains, a dog and ramen spread out from the other person's profile photo",
    title: 'You Match, but the Messages Die Out: Building a Profile and Photos That Keep Conversations Going',
    lead: '"I get matches, but the messages stop after a few exchanges" is a common problem. Often the cause is not just what you write, but your profile itself.',
    sections: [
      { h: 'No Topics, No Conversation', b: 'When messages do not continue, it is usually because neither side knows what to talk about. If your profile gives the other person nothing to ask about, things end after the greetings and introductions.' },
      { h: 'Start Your First Message from Their Profile', b: 'Instead of just "Nice to meet you," mention their hobbies or photos and add one easy-to-answer question; you will get more replies. Do not bombard them with questions; share a little about yourself too, and keep the conversation going back and forth.' },
      { h: 'Sub Photos Are Conversation Starters', b: 'Photos that show your hobbies, favorite places or how you spend your days off make it easy for people to ask, "Where is this?" or "What are you doing here?" Photos do not just show how you look; they also create a reason to talk.' },
      { h: 'A Profile People Want to Message Starts with Your Photos', b: 'At a PhotoMatch shoot, we capture shots with different expressions and moods at seasonal spots in Nagoya and Gifu. Get a profile in one shoot where your main photo catches the eye and your sub photos get the conversation going.', link: 'See available slots' },
    ],
  },
  'second-date': {
    survey: {
      finding: 'chose hobbies or skills as a topic that had worked or might work well on a date before becoming a couple. It was the top choice, with multiple answers allowed.',
      tip: 'If they light up when talking about a creative hobby, try asking what they’ve made recently.',
    },
    links: { 2: "Read how to choose photos with no gap from the real you" },
    imageAlt: "Illustration: after a first date, a man and a woman walk side by side out of a café; he points to the next place to go and she smiles and nods",
    title: 'Your First Date Does Not Lead to a Second? What to Review to Move Forward on Dating Apps',
    lead: '"I get to a first date, but never a second" is another common worry. Look not only at the date itself, but also at the impression you make before you meet.',
    sections: [
      { h: 'Keep the First Date Short and Leave Them Wanting More', b: 'One to two hours at a café is a good guide for a first date. Too long and you both get tired and the impression blurs. Wrapping up while you still want to talk a little more makes it easier to set the next date. Send a thank-you message the same day.' },
      { h: 'Listen More than You Talk', b: 'Avoid talking only about yourself: show interest, ask questions and respond as you listen. When you find something in common, you can naturally suggest the next plan: "Shall we go there next time?"' },
      { h: 'A Gap from Your Photos Can Cost You the Second Date', b: 'If you look very different from your photos when you meet, that alone can make it harder to move forward. Using photos where the current you comes across naturally, instead of heavily edited or old ones, protects your first impression on the date.' },
      { h: 'Shape Your Impression Before You Meet', b: 'Your profile photo is a second first impression, before you even meet. At PhotoMatch, a professional photographer brings out your natural expressions in a 45-minute shoot in Nagoya or Gifu. Show up looking like your photos, and your first date has a solid foundation for a second.', link: 'See available slots' },
    ],
  },
  'pro-natural': {
    survey: {
      finding: 'said it was important to show their real selves on their profiles. The survey did not test whether people could spot professional photos.',
      tip: 'Ask for both a posed portrait and a walking shot taken mid-conversation. Compare how you feel in each.',
    },
    imageAlt: 'Illustration: a man walks along a tree-lined sidewalk, laughing with a female photographer holding a camera, a natural on-the-street shoot rather than a studio',
    title: 'Will People Know a Pro Took My Dating Photos? How to Keep Them Natural',
    lead: 'Worried that booking a photographer might look like too much effort? Picture what you’d wear and how you’d smile on a first date. Here’s what to ask for and how to talk about the photos afterward.',
    sections: [
      { h: 'Some people may recognize a professional portrait', b: 'Soft backgrounds and careful lighting can suggest a professional shoot. Give people a glimpse of your everyday self too. Try a shirt you wear often and a tree-lined path like the one you walk on weekends.' },
      { h: 'Ask for a specific action', b: 'If holding a smile feels awkward, ask the photographer to call your name as you walk. Try one shot as you turn and another as you start chatting. Compare the two to see which expression feels familiar.', link: 'See what happens if you feel camera-shy' },
      { h: 'Let the next photo tell a different story', b: 'Follow a bright portrait with a recent outing. A shot of you studying a map on a trip gives someone a reason to ask where you went. Compare face shape and skin texture across the photos to spot inconsistent editing.', link: 'Choose photos that look like you in person' },
      { h: 'What if someone asks who took it?', b: 'A simple answer works. “I didn’t have many photos of myself, so I booked a photographer.” If you enjoyed the evening light in Sakae, mention it. Choose a detail you genuinely remember.' },
      { h: 'Share the mood you want after booking', b: 'PhotoMatch’s questionnaire lets you describe your preferences and concerns. Try a familiar scene such as laughing with friends. Choose a 45-minute session in Nagoya or Gifu.', link: 'See available slots' },
    ],
  },
  'howto-women': {
    survey: {
      finding: 'of men listed excessive editing among the things they would avoid in a marriage profile photo.',
      tip: 'Compare the original and the edit side by side. Do your eyes, face shape and skin texture still look familiar?',
    },
    imageAlt: "Illustration: a woman in a pale lavender blouse smiles brightly, with sub photos of a full-body shot, a caf\u00e9 and the seaside, photographed by a female photographer as hearts gather",
    title: 'For Women: How to Take Dating-App Photos That Get More Likes, Without Overdoing It',
    lead: '"I get likes, but I rarely match with people who suit me." This is a common worry for women. Who chooses you depends a lot on your photos. Here is how to take photos that make sincere people think, "I would like to meet her."',
    sections: [
      { h: 'Main Photo: A Bright Smile Where Your Face Is Clearly Visible', b: 'Your main photo should be an upper-body shot where your face is clearly visible. Masks, sunglasses, stickers covering your face and shots taken from far away do not show who you are, and the most serious people are the first to pass. Smile with slightly raised corners of your mouth in bright natural light. Turning just a little from the front makes your expression look softer.' },
      { h: 'Keep Editing to Evening Out Your Skin', b: 'Edits that change your face shape or eye size are what make people think "she looks different from her photos" when you meet. Limit yourself to slightly evening out skin tone and brightness, and choose a photo that shows the usual you on your best day. Photos that are not overdone also make your first date feel more reassuring.', link: 'Read how to choose photos with no gap from the real you' },
      { h: 'Use Sub Photos to Show Your Vibe and Your Days Off', b: 'For sub photos, add one full-body shot and photos that show your days off, such as cafés, trips or hobbies. Keep photos with friends to a minimum, since it becomes hard to tell which one is you. Everyday smart outfits tend to draw sincere people more than revealing clothes.', link: 'Read how to combine main and sub photos' },
      { h: 'Soft Colors Brighten Your Face', b: 'Soft colors like white, beige, pale blue and lavender brighten your face and make you look approachable. A top with a clean neckline keeps the focus on your face. Plain fabrics look more refined in photos than big patterns.' },
      { h: 'You Can Request a Female Photographer', b: 'At PhotoMatch, you can request a female photographer or bring someone along to the shoot. Shoots take 45 minutes at seasonal locations in Nagoya and Gifu. Because you chat with the photographer as you go, your photos keep natural expressions rather than forced smiles, and you get both main and sub photos in one shoot.', link: 'See available slots' },
    ],
  },
  'age-30-40': {
    survey: {
      finding: 'of members wanted to learn about someone’s personality from their profile. Multiple answers were allowed, and the figures cover all age groups surveyed.',
      tip: 'If you enjoy cooking, try a shot of yourself plating the dish alongside a photo of the finished meal.',
    },
    imageAlt: 'Illustration: a man in his late 30s in a navy knit over a white shirt smiles calmly on a tree-lined street, with sub photos of cooking and reading in a café',
    title: 'Dating Photos for Men in Their 30s and 40s | Three Shots That Work Together',
    lead: 'Got a suit photo but hardly any weekend shots? Check whether your profile shows your face, your full outfit and a hobby. Try these outfit and framing ideas for men in their thirties and forties.',
    sections: [
      { h: 'First, a portrait someone could recognize at a meeting place', b: 'Choose a chest-up shot with your current hair and glasses. Try a navy knit over a white shirt in open shade along a tree-lined path. Shrink the photo to thumbnail size and check that you can see your eyes and smile.', link: 'Review grooming tips before the shoot' },
      { h: 'Second, a full-length weekend outfit', b: 'If your work portrait shows a blazer, try a casual shirt and tapered pants on a walk. Ask for a wider shot that includes your shoes. This also adds variety if most of your photos are seated.', link: 'Choose colors and fit for your photos' },
      { h: 'Third, a hobby someone can ask about', b: 'If you cook, try a side view of you plating pasta. A line about making tomato sauce on weekends can lead to a conversation about favorite dishes. Pick something you actually do and enjoy talking about.', link: 'Pair your photos with a short bio' },
      { h: 'Try two sample lineups with photos you own', b: 'In your thirties with a full-length travel shot? Try a knitwear portrait, the travel photo and a candid cooking shot. In your forties with a work headshot? Try a recent smile, a full-length blazer shot and a photo holding your favorite camera. Adapt either example to your life at any age.' },
      { h: 'Tell the photographer which photos you need', b: 'Already have a hobby shot? Focus the session on a portrait and a full-length photo. Use the post-booking questionnaire to request a casual walking shot and a smiling portrait. PhotoMatch offers 45-minute sessions in Nagoya and Gifu.', link: 'See available slots' },
    ],
  },
  'winter-photo': {
    survey: {
      finding: 'of women said they would avoid photos showing unkempt clothing. The question was not specific to winter.',
      tip: 'Check your coat’s collar and cuffs for lint or pilling, then open the coat and check the layer underneath for wrinkles.',
    },
    imageAlt: "Illustration: on a winter evening at a station plaza with warm lights, a man in a beige coat, white knit and scarf smiles holding a hot drink while being photographed",
    title: 'Winter Profile Photos: Tips for Looking Great in Coats and Knitwear, Plus Winter Spots in Nagoya and Gifu',
    lead: 'Winter has a reputation for heavy-looking clothes and dark photos, but it is actually a season when knitwear and coats bring a warm feel. Here are tips for winter profile photos that make a good impression.',
    sections: [
      { h: 'Add One Bright Color to Winter Photos', b: 'An outfit of only black or gray coats tends to look heavy and dark in photos. Adding one bright color near your face, such as a white or beige knit or a bright scarf, instantly lights up your expression.' },
      { h: 'Wear Your Coat Open to Show What Is Underneath', b: 'A buttoned-up coat can make you look bulky. Opening it to show the knit or shirt underneath looks neater and cleaner. Taking a few shots without the coat also gives you sub photos that show your build and style.' },
      { h: 'Keep the Cold from Stiffening Your Face', b: 'Cold makes faces stiff and noses and cheeks red. Wait somewhere warm until just before the shoot, and warm up with hand warmers or a hot drink. Days are short in winter, so daytime is best for natural light. From 5:00 pm, you can get an evening shot with city lights in the background.' },
      { h: 'Winter Locations in Nagoya and Gifu', b: 'PhotoMatch winter shoots take place around Sakae Station in Nagoya and around Gifu Station in Gifu. Both are close to the station, so there is little walking even on cold days. You can shoot a stylish cityscape by day and city lights by night.', link: 'See photo spots for each season' },
      { h: 'Winter Is the Time for a Warm, Inviting Photo', b: 'Shoots take 45 minutes, so you do not need to stay outside for long even in the cold season. Because you chat with the photographer as you go, your natural smile comes through. Why not refresh your profile photos before the New Year or Valentine\'s Day?', link: 'See available slots' },
    ],
  },
  'self-intro': {
    survey: {
      finding: 'had found it somewhat or very difficult to convey their personality using the information and features available in dating apps.',
      tip: 'Try adding detail to “I like cafés.” For example, “On Saturday mornings I read at my neighborhood coffee shop.”',
    },
    imageAlt: "Illustration: a woman in a caf\u00e9 smiles as she writes her self-introduction on her phone, with hobby icons (coffee, cooking, a park) and speech bubbles floating above and her caf\u00e9 photo on the screen",
    links: { 4: "Read how to build a profile that keeps messages going" },
    title: 'Writing Your Dating-App Self-Introduction: How to Pair It with Your Photos to Keep Conversations Going (with an Example)',
    lead: 'After your photos catch someone\'s interest, your self-introduction is what they read next. Not sure what to write, or yours always ends up too short? Here is how to write a self-introduction that pairs with your photos and makes people want to message you, with an example.',
    sections: [
      { h: 'Your Self-Introduction Continues Your Photos', b: 'Your photos create the first impression and your writing shows your personality. Your self-introduction is where people who liked your photos go next to check. When the feel of your photos and the content of your text connect, people feel reassured that you seem trustworthy.' },
      { h: 'Four Basic Parts', b: '1) A greeting and why you started using the app (kept positive), 2) your work and how you spend your days off, 3) your hobbies and favorite things, 4) the kind of person you hope to meet, plus a closing line. Writing in this order keeps it naturally organized. Around 200 to 400 Japanese characters is a good length: too short and your personality does not come across, too long and people may not read to the end.' },
      { h: 'Example Using These Four Parts', b: '"Hello, and thank you for visiting my profile. I work in sales in Nagoya. On my days off I like visiting cafés and taking walks in nearby parks as the seasons change. Lately I have also gotten into cooking, and on weekends I make curry from scratch with spices. I would love to meet someone I can laugh with and be myself around. I hope we can start by chatting casually over messages." Work, days off, hobbies and the person you hope to meet all fit in naturally.' },
      { h: 'Things to Avoid', b: 'Negative phrases like "I only joined because I have no chance to meet anyone," or a long list of strict conditions like "no time-wasters," put readers on guard. A one-line or blank introduction also fails to show that you are serious. The trick is to write in positive terms, such as "I like people who..."' },
      { h: 'Use Photos and Text to Create a Reason to Talk', b: 'Mention the hobbies and places in your sub photos in your self-introduction too. For example, if you have a café photo, just adding "I love visiting cafés" makes it easy for someone to message, "Do you have a favorite café?" When your photos and text work together, conversations start naturally.' },
      { h: 'Photos That Match Your Self-Introduction, in One Shoot', b: 'With PhotoMatch, the counseling sheet after booking lets you share the look you want and what you enjoy in advance. Matching the hobbies and weekend vibe in your self-introduction, you get both main and sub photos in 45 minutes at seasonal locations in Nagoya and Gifu.', link: 'See available slots' },
    ],
  },
  grooming: {
    survey: {
      finding: 'of men said they groomed their eyebrows in preparation for their profile photo. The question was about their own preparations.',
      tip: 'Use daylight to check stray hairs and balance while keeping the shape of your usual beard or brows.',
    },
    imageAlt: "Illustration: a man styles his hair in front of a bathroom mirror in the morning, with hair wax, an eyebrow comb, skincare and a razor on the counter and a pressed shirt hanging nearby",
    links: { 2: "Read about the shoot day and natural smiles", 3: "Read which colors and fits look best in photos" },
    title: 'Grooming Before Your Shoot: How Much Hair, Eyebrows and Skin Change Your Profile Photos',
    lead: 'If a pro is taking your photos, a little preparation makes the results even better. Here are grooming tips for the day before and the day of your shoot, covering hair, eyebrows, skin and hands.',
    sections: [
      { h: 'Hair: Get a Cut a Week Before the Shoot', b: 'Freshly cut hair tends to look unnatural in photos. A cut about a week before the shoot gives it time to settle. On the day, use just a little styling product for a natural texture. Keeping your bangs out of your eyes makes your expression come through clearly.' },
      { h: 'Eyebrows: Tidying Them Changes Your Look', b: 'Eyebrows shape the impression your face gives. Simply removing stray hairs and evening out the length makes your face look neat and clean. If you fill them in, use a color that blends with your hair. The key is not to over-groom them too thin.' },
      { h: 'Skin: Moisturize and Sleep Well the Day Before', b: 'Get a good night\'s sleep, and avoid salty food and alcohol the night before to prevent puffiness. Moisturizing after washing your face makes your skin look softer in photos. Shave carefully on the morning of the shoot to avoid razor irritation. If shine bothers you, bring blotting paper.', link: 'Read about the shoot day and natural smiles' },
      { h: 'Hands and Clothes: Small Details That Show', b: 'In shots where your hand is near your face or holding a cup, your hands show clearly. Keep your nails short and clean. Wrinkles, pilling and dirty shoes also stand out in full-body shots. Ironing and de-pilling the day before gives you peace of mind.', link: 'Read which colors and fits look best in photos' },
      { h: 'It Does Not Have to Be Perfect: Share Any Concerns in Advance', b: 'What matters is looking clean, not a carefully constructed look. With PhotoMatch, the counseling sheet after booking lets you share anything you are self-conscious about and the look you want in advance. Shoots take 45 minutes at seasonal locations in Nagoya and Gifu. Prepare a little, and capture yourself at your best.', link: 'See available slots' },
    ],
  },
  'photo-refresh': {
    survey: {
      finding: 'found it difficult to choose profile photos. This question did not measure how updating photos affected matches.',
      tip: 'Shortlist a photo that matches your current hair and wardrobe. Ask a friend whether they could pick you out at a meeting point.',
    },
    imageAlt: "Illustration: a man on a sofa swaps his profile photo on his phone, from an old winter photo marked with an \u00d7 to a bright new smiling photo among fresh green leaves marked with a heart, with an arrow and a calendar icon",
    title: 'When to Change Your Dating-App Photos: Three Signs It Is Time for a Refresh',
    lead: '"I got likes when I started, but lately the response has dropped off." If that sounds familiar, it may be time to review your profile photos. Here are the signs it is time for new photos, and how to swap them efficiently.',
    sections: [
      { h: 'Three Signs It Is Time to Review Your Photos', b: '1) Your likes and matches have clearly dropped since you started. 2) It has been more than a year since your current photos were taken. 3) Your look has changed since then: hairstyle, build, glasses and so on. If even one applies, changing your photos may bring the response back.' },
      { h: 'Out-of-Season Photos Look Dated', b: 'A heavy coat in midsummer, short sleeves in midwinter: photos that do not match the season make people wonder when they were taken. Swapping in photos taken in that season\'s clothes about every six months makes your whole profile come across as the current you.', link: 'See photo spots for each season' },
      { h: 'No Need to Change Everything: Start with Your Main Photo', b: 'The biggest effect comes from replacing your main photo. Changing just the main photo transforms your profile\'s first impression. For sub photos, swapping out one or two old or out-of-season ones is enough.', link: 'Read the roles of main and sub photos' },
      { h: 'Check Your Current Photos First', b: 'Is it a selfie? Is your face clearly visible? Do you have only one photo? Does it look clean? Is there a full-body shot? Knowing where your current photos fall short before you prepare new ones makes a reshoot far more effective.', link: 'Read the five checks for photos that do not match' },
      { h: 'If You Reshoot, Do Main and Sub Photos Together', b: 'With PhotoMatch, you can reshoot your main and sub photos together in 45 minutes at seasonal locations in Nagoya and Gifu. Because you are photographed in clothes and settings that suit the season, your whole profile is refreshed as the current you.', link: 'See available slots' },
    ],
  },
  tapple: {
    survey: {
      finding: 'welcomed a first message that mentioned a specific profile detail, such as a hobby. Multiple answers were allowed.',
      tip: 'Give a hobby photo a little context in your bio, such as where you went or what you tried recently.',
    },
    imageAlt: "Illustration: a large smiling profile photo of a man fills a phone screen, with full-body, caf\u00e9 and hiking sub photos stacked behind; a finger is about to swipe, and hobby icons (coffee, camera, mountain) float nearby",
    title: 'Choosing Photos for Tapple: One Shot That Speaks at a Glance on a Swipe App, and Sub Photos That Show Your Hobbies',
    lead: 'Tapple is a swipe-style app where you look at photos and decide, one person at a time, "maybe" or "not for me." Decisions happen in an instant, so photos carry a lot of weight. Here is what makes photos get chosen on Tapple.',
    sections: [
      { h: 'On Tapple, You Are Chosen by Your Photos and Hobbies', b: 'On swipe apps, people decide as soon as they see your photos. They read your profile text only after your photos catch their interest. Tapple is also known for connections that start from shared hobbies, so photos that show how you spend your days off are especially strong.', link: 'Read which photos suit each type of app' },
      { h: 'Main Photo: Face Fairly Large, Bright, Clean Background', b: 'Choose a shot where your face and expression are clear at a glance, even when it fills the phone screen. Ideally your face is fairly large in the frame, in bright natural light, against an uncluttered background. Photos taken from far away or in dim rooms do not register in a split-second swipe.' },
      { h: 'Order the Rest So Your Personality Comes Through as People Swipe', b: 'Put a full-body shot second, a hobby or outing shot third, and a natural expression, such as at a café, fourth. Arranging them in a planned order lets your personality come across as people flip through. Keep photos with friends to a minimum, since they make it harder to tell which one is you.' },
      { h: 'Match Your Hobby Photos to Your Profile', b: 'When the hobbies in your profile match what your photos show, it is easy for people to think, "I will start with that topic." If you love cafés, include a café shot; if you love the outdoors, include a shot in a park or nature.', link: 'Read how to write a self-introduction that connects to your photos' },
      { h: 'A Photo That Stops the Swipe, with a Pro in 45 Minutes', b: 'With PhotoMatch, you can shoot your main photo and hobby-focused sub photos together at seasonal locations in Nagoya and Gifu. Because you chat with the photographer as you go, your photos keep bright, cheerful, natural expressions.', link: 'See available slots' },
    ],
  },
  'nagoya-date': {
    survey: {
      finding: 'selected a café or restaurant as their preferred first-date venue. It was the most popular choice in a survey not limited to Nagoya.',
      tip: 'Meeting in Sakae? Look for a short walk near the café in case you both want to spend a little longer together.',
    },
    imageAlt: "Illustration: on a first date, a man and a woman walk side by side with coffee along a tree-lined park promenade in Sakae, with the TV tower and a glass-roofed structure behind them and caf\u00e9, tree and map-pin icons floating nearby",
    links: { 0: "Read how to turn a first date into a second", 1: "See photo spots and meeting points in Nagoya", 3: "See Nagoya photo spots for each season" },
    title: 'The Best Areas in Nagoya for a First Date: Choosing a Place to Meet Someone from a Dating App, from Sakae and Osu to Meijo Park',
    lead: 'The day you first meet someone from a dating app, it is hard to decide where to meet and where to spend your time. Here are the areas in Nagoya that suit a first date, by atmosphere and how you want to spend it.',
    sections: [
      { h: 'A First Date Works Best as a Café Plus Somewhere to Walk', b: 'About one to two hours over tea at a café is a good length for a first date. If the conversation flows, take a short walk nearby. Choose an area where that flow comes naturally. Picking somewhere close to a station, easy for both of you to reach, matters too.', link: 'Read how to turn a first date into a second' },
      { h: 'Sakae: The Safe Choice, Easy to Meet Up, with Parks Nearby', b: 'Centered on Sakae subway station, this is the heart of Nagoya, full of cafés and shopping. Meeting points are easy to find, and on rainy days you can get around via the underground malls. After a café, a walk around Hisaya-odori Park or Oasis 21 is a classic. The city lights are lovely at night, so it also suits evening meetups.', link: 'See photo spots and meeting points in Nagoya' },
      { h: 'Osu: A Lively Area Full of Conversation Starters', b: 'Around Osu Kannon temple spreads a shopping arcade that is fun for snacking as you stroll. Vintage clothing stores, little shops and food from many countries line the streets, so topics come up just by walking. The relaxed atmosphere makes it a good first-date pick for people who get nervous.' },
      { h: 'Meijo Park: For a Slow Talk Surrounded by Green', b: 'This large park lies just north of Nagoya Castle. Walking among the trees, you can talk at a relaxed pace. It is perfect for a slow stroll after tea at a café. The scenery changes with the seasons, so coming back in a different season for a second date is fun too.', link: 'See Nagoya photo spots for each season' },
      { h: 'Kakuozan and Nagoya Station: Choose by Mood or Convenience', b: 'If you like a calm atmosphere, try Kakuozan, where small cafés and shops line the approach to Nittaiji temple. If your date is coming from far away, or it is raining, the Nagoya Station area is convenient: you can spend time indoors close to the station without worrying about the weather.' },
      { h: 'Get Your Profile Photos Ready Before You Meet', b: 'The reassurance of a first date starts with "they look just like their photos." If you use photos that naturally show the current you, there is no gap when you meet and you can focus on the conversation. With PhotoMatch, you get main and sub photos in 45 minutes at seasonal locations in Nagoya.', link: 'See available slots' },
    ],
  },
  'nagoya-compare': {
    survey: {
      finding: 'of men said they hired a studio or professional for a profile photo. This survey of Bridal Net members did not compare the five providers.',
      tip: 'When comparing quotes, also check sample shots taken around the time of day you want to book.',
    },
    imageAlt: 'A woman on a terrace overlooking Nagoya’s TV tower compares her studio portrait with an outdoor snapshot.',
    title: 'Nagoya Dating Photo Services in 2027 | Five Compared',
    lead: 'It can be hard to compare quotes when session lengths and photo counts vary. We chose the main plans of about 45 minutes from five services in Nagoya and compared prices including tax, the number of photos delivered and the shooting hours.',
    sections: [
      {
        h: 'Compare the five services at a glance',
        table: [
          ['Service', 'Tax incl.', 'Photos', 'Hours'],
          ['PhotoMatch', '¥7,800', '20 phone', '6:00–22:00'],
          ['Sakuphoto', '¥8,800', '30 phone', 'On request'],
          ['PhotoMatch', '¥9,800', '20 camera', '6:00–22:00'],
          ['Matching Photo', '¥10,800', '35', '10:00–20:00'],
          ['Photojoy', '¥14,300', '30 camera', '10:00–18:00'],
          ['Otophee', '¥16,500', 'All shots', 'On request'],
        ],
        b: 'PhotoMatch checked the selling prices of these 45-minute plans on the official sites on January 1, 2027. Extras are excluded, and Otophee also charges café costs. The PhotoMatch Smartphone plan had the lowest price, while the other services deliver more photos. Hours are the booking choices for Photojoy and the listed shooting hours for Matching Photo. Sakuphoto and Otophee confirm a time after you send your preferred dates. Check current prices and locations before booking.',
      },
      { h: 'PhotoMatch | ¥7,800 phone or ¥9,800 camera, 20 photos each', b: 'Both the Smartphone plan and Standard (dedicated camera) last 45 minutes. Meeting points in Nagoya change seasonally, with sessions from 5 pm in Sakae. Allow time to get there from the station after work. If your matches do not increase within 30 days, we reshoot for free.', link: 'Check PhotoMatch prices and meeting points in Nagoya' },
      { h: 'Sakuphoto | ¥8,800 for 30 phone photos', b: 'Sakuphoto shoots only with smartphones. Its Standard plan is 45 minutes with 30 photos, delivered two days later. In Aichi it shoots around Sakae Station; Gifu was not on its area list as of January 1, 2027. If you shoot inside a café, you pay for the photographer’s order too. We found no guarantee about match numbers in its plan details.', link: 'Check the official Sakuphoto plan' },
      { h: 'Matching Photo | ¥10,800 for 35 photos', b: 'Standard takes about 45 minutes and includes brightness and saturation adjustments. You can compare subtle differences in expression across 35 images. Check the optional fees if you want staff to select a photo for you. If you get no extra likes in the month after changing your main photo, the shoot fee is refunded; conditions apply, such as sending your like count beforehand.', link: 'Check the official Matching Photo plan' },
      { h: 'Photojoy | ¥14,300 for 30 DSLR photos', b: 'The Standard session lasts 45 minutes and includes 30 DSLR photos. Photojoy lists color adjustments and no additional retouching. Ask about skin retouching in advance if it matters to you. Travel costs are included. If your matches do not increase in the month after changing your main photo, one free reshoot is available.', link: 'Check the official Photojoy plan' },
      { h: 'Otophee | ¥16,500 plus café costs, all photos', b: 'This plan lasts up to 45 minutes, uses both a DSLR and a phone, and delivers every shot. Café or venue costs, including the photographer’s, are extra. There is a refund if your likes do not increase, but the conditions are detailed: for example, you must have had fewer than five likes before the shoot. Read them before you apply.', link: 'Check the official Otophee plan' },
      { h: 'Other ways to get your photos', b: 'For a single shot, try a phone timer or trade photos with a friend. If you have a specific style in mind, look through independent photographers’ portfolios. A studio may suit a matchmaking agency’s background or framing requirements.', link: 'Try a self-timer or ask a friend' },
      { h: 'Write down two shots before booking', b: 'You might want a smiling portrait and a full-length outfit photo. Look for both in the portfolio and check that you can reach the meeting point in time. PhotoMatch lets you view slots before creating an account.', link: 'See available slots' },
    ],
  },
  'no-photographer': {
    survey: {
      finding: 'took their own marriage profile photo with a phone or digital camera. The survey did not ask about timers.',
      tip: 'Keep your phone in one position and move just the chair to find a distance that works for you.',
    },
    imageAlt: 'A man sits by a window facing a phone on a small tripod set for a timed portrait.',
    title: 'No One to Take Your Dating Profile Photo? Try a Timer or Ask a Friend',
    lead: 'Your camera roll is full of food and scenery, and asking a friend feels awkward. Start with a chair by a window and the timer on your phone. Aim for one clear portrait of yourself.',
    sections: [
      { h: 'Sit at an angle to a window', b: 'Find a window with indirect daylight. With the window behind you, your face may fall into shadow. Turn your chair until you see light in both eyes. Check the background for mail and reflections in mirrors.' },
      { h: 'Set the phone at eye level and try a ten-second timer', b: 'Place your phone upright on a stable stand or tabletop tripod, level with your eyes when seated. Move the chair back until the frame includes your chest. Take a test shot and leave a little room above your head.' },
      { h: 'Change your gaze for a second shot', b: 'Look into the lens and exhale slowly for the first shot. For the second, look to one side and glance back just before the timer ends. Compare the thumbnails. Which one would help someone spot you at a meeting place?', link: 'Pair your main photo with supporting shots' },
      { h: 'Ask a friend for one specific shot', b: 'Try “Could you take a couple of full-length shots by that tree on our way out? I’d like one for my profile.” Offer to return the favor. If you want to post a photo together, ask first.' },
      { h: 'Get help with expressions and posing', b: 'If your shoulders tense up every time, a photographer can talk you through the shot. After booking with PhotoMatch, use the questionnaire to mention concerns such as closing your eyes when you smile. Sessions in Nagoya and Gifu last 45 minutes.', link: 'See available slots' },
    ],
  },
  'phone-vs-camera': {
    survey: {
      finding: 'of women listed excessive editing among the things they would avoid in a marriage profile photo. The question did not compare phones with dedicated cameras.',
      tip: 'For either device, look at sample portraits and check how naturally they show skin tone and texture.',
    },
    imageAlt: 'Two illustrations of the same man compare a phone snapshot showing the street with a camera portrait against softly blurred greenery.',
    title: 'Phone or Camera for Dating Photos? Compare the Look and the Cost',
    lead: 'Consider a phone to show the street around you, or a dedicated camera for a portrait with a softly blurred background. Open your current profile and look for the shot that would add something new.',
    sections: [
      { h: 'Keep the street in your phone shot', b: 'Picture yourself smiling mid-step outside a café. The awning and the tree-lined street give a glimpse of your weekends. If signs or passersby compete for attention, shift a few steps until the space around your face is clear.' },
      { h: 'Draw attention to your expression with a camera', b: 'On that same street, step away from the trees for a chest-up portrait with a soft green backdrop. This can make a good lead photo if you already have full-length shots. Tell your photographer how much background you want to keep.' },
      { h: 'Distance and eye contact matter too', b: 'A phone can blur the background in portrait mode, and a camera can keep the street sharp. Try asking your photographer to step back and chat while shooting. When reviewing examples, look at the expression and background separately.', link: 'Get a relaxed expression on a professional shoot' },
      {
        h: 'Same 45 minutes and 20 photos, ¥2,000 apart',
        table: [
          ['Device', 'Tax incl.', 'Example look'],
          ['Phone', '¥7,800', 'Street in focus'],
          ['Camera', '¥9,800', 'Soft background'],
        ],
        b: 'At PhotoMatch the Smartphone plan costs ¥7,800 and Standard with a dedicated camera costs ¥9,800, including tax. Both include 45 minutes and 20 photos. Decide whether the look you prefer is worth the difference to you.', link: 'Choose a plan for your budget',
      },
      { h: 'Book the shot your profile is missing', b: 'Already have travel snapshots? Consider a closer portrait with a dedicated camera. If you have a formal headshot, add a casual weekend scene with a phone. Check available plans in Nagoya and Gifu.', link: 'See available slots' },
    ],
  },
  'omiai-with': {
    survey: {
      finding: 'wanted to learn about personality from a profile in a Bridal Net survey that allowed multiple answers.',
      tip: 'When you mention a hobby on Omiai or with, include a photo showing what you enjoy about it.',
    },
    links: { 0: "Read the trends by type of app" },
    imageAlt: "Illustration: a sincere main photo of a man in a light-blue shirt beside sub photos of cooking, reading in a caf\u00e9 and hiking, with a handshake icon and a heart icon joined by a dotted line",
    title: 'Profile Photos for Omiai and with: Showing Sincerity and Personality',
    lead: 'The basics of a good photo are the same on every app, but what users look for differs a little from app to app. Here is how to choose photos that fit Omiai and with.',
    sections: [
      { h: 'The Basics Are the Same Everywhere', b: 'Your face clearly visible, a bright and natural smile, and a clean look — these three are essential on any app. On top of that, adjusting your main and sub photos to suit each app\'s atmosphere and what its users value makes them even more effective.' },
      { h: 'Omiai: Lead with Sincerity and a Clean Look', b: 'Omiai is known as an app where many people are looking for something serious. For your main photo, choose a bright shot in calm clothing with your face clearly visible. Including a shot in a jacket or collared shirt conveys sincerity. Keep unusual photos and heavy editing to a minimum.' },
      { h: 'with: Sub Photos That Show Your Personality and Hobbies', b: 'with emphasizes meeting people through personality and values, so consistency between your profile text and photos makes a good impression. Sub photos that spark conversation — hobbies, favorite places, natural expressions — also make it easier to start messaging.' },
      { h: 'Using the Same Photos on Several Apps', b: 'It helps to shoot two styles: one more formal and one more casual. You can then swap your main photo per app — the formal one on Omiai, the casual one on with. Bring one change of clothes on the day and you can get both in a single shoot.' },
      { h: 'Check Out Our Pairs Article Too', b: 'The thinking behind a good main photo is the same on Pairs and other apps. We cover what makes a main photo that gets more likes in a separate column.', link: 'Read how to choose your Pairs main photo' },
    ],
  },
};
