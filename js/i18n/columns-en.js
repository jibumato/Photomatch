// English text for the column articles in js/data.js (COLUMN_ARTICLES), keyed
// by article id. Mirrors the structure of the Japanese source: title, lead and
// sections[{ h, b }]. The generated HTML stays Japanese (SEO); js/pages/
// column-article.js and column.js swap this in when the visitor picks English.
// Keep the section count in step with COLUMN_ARTICLES — a missing entry just
// falls back to the Japanese text.
export const COLUMN_EN = {
  nagoya: {
    links: { 0: "Read our comparison of ways to get photos in Nagoya", 1: "See the best seasonal photo spots in Nagoya", 2: "See shoots, prices and meeting points in Nagoya" },
    imageAlt: "Illustration: with Nagoya Castle in the background, a man smiles naturally in dappled sunlight as a photographer takes his picture, leaving selfies behind",
    title: 'Getting Dating-App Photos Taken in Nagoya? Time to Retire the Selfie',
    lead: 'Sakae, Osu, Nagoya Castle: Nagoya has photogenic spots within walking distance of each other, which makes it a surprisingly good city for profile shoots. Here is how to get photos for your dating-app profile in Nagoya, compared on cost and time.',
    sections: [
      {
        h: 'Three Ways to Get Photos Done in Nagoya',
        b: '(1) Selfies: free, but they tend to look unnatural and usually get fewer matches than photos taken by someone else. (2) Studio matchmaking photos: high quality, but expensive at ¥20,000–30,000, and the backdrop often ends up looking like an ID photo. (3) On-location shoots: shot in natural light out on the street, they give you a natural, "app-style" photo, and the cost stays down.',
      },
      {
        h: 'Why Outdoor Shoots Suit Dating Apps',
        b: 'What people like in a main dating-app photo is not a polished studio shot but one that looks like it was taken naturally on a day off. With the streets of Sakae or the greenery of Tsurumai Park behind you, you come across as both clean-cut and approachable.',
      },
      {
        h: 'As Little as 45 Minutes in Nagoya and Gifu',
        b: 'PhotoMatch is based in Nagoya and covers Gifu as well. Meet at an easy-to-reach spot such as Sakae or Osu, and the shoot is done in 45 minutes. You can fit it in after work or on a day off, and your photos are usually delivered within 3 business days.',
      },
    ],
  },
  'howto-men': {
    links: { 1: "Read how to combine main and sub photos", 2: "See photogenic spots in Nagoya" },
    imageAlt: "Illustration: a man in a white shirt smiles naturally, surrounded by three photo cards (a smiling close-up, a full-body shot and a caf\u00e9 shot) with hearts piling up as likes",
    title: 'How to Take Photos That Get Men Noticed on Dating Apps [Save This]',
    lead: 'The same person can get several times more likes depending on the photo. This guide explains how men can take profile photos that get chosen on dating apps, split into main and sub photos.',
    sections: [
      {
        h: 'Your Main Photo Is 90% a Clean Look and a Natural Smile',
        b: 'The main photo sets the first impression, and the rule is an upper-body, front-facing shot with a natural smile. How you lift the corners of your mouth without showing too many teeth, and how you balance looking at the camera with looking away, change the impression a lot. Avoid photos where sunglasses or a hat hide your face, and photos that are heavily edited.',
      },
      {
        h: 'Use Sub Photos to Show Everyday Life and a Touch of the Unexpected',
        b: 'Even if your main photo makes a good impression, a set of sub photos that are all selfies leaves people uneasy. It works best to convey your personality from several angles: a full-length shot in casual clothes, a hobby or outdoor scene, a shot from behind or in profile.',
      },
      {
        h: 'Master Light and Background, and the Likes Will Follow',
        b: 'Soft light on an overcast day and the slanting light of late afternoon make skin look good. Choose an uncluttered background that sets you off. This is hard to do on your own, so leaving it to a pro keeps you from going wrong.',
      },
    ],
  },
  'no-match': {
    links: { 0: "Read why selfies work against you", 1: "Read how many photos to post and how to combine them", 2: "Read how to choose clean-cut outfits" },
    imageAlt: "Illustration: a man puzzles over his phone on a park bench; a dark selfie, a distant shot and a group photo get an \u00d7, a smiling close-up gets a heart, and a five-point checklist floats above",
    title: 'Not Getting Matches on Dating Apps? Your Photos May Be the Cause: 5 Things to Check',
    lead: '"I log in every day and still get no matches": in most cases, the real cause is the photos. Here are five checkpoints you can fix starting today.',
    sections: [
      {
        h: '1. Is Your Main Photo a Selfie?',
        b: 'A selfie does not show how others see you, and it tends to convey a gap with the real you or a lack of confidence. In a great many cases, simply switching to a photo taken by someone else raises the match rate.',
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
    links: { 2: "Read how pro photos avoid looking overdone" },
    imageAlt: "Illustration: on the left, a stiff selfie taken from below in a dim room; on the right, the same man laughing naturally in a sunny park as someone else photographs him",
    title: 'Why Are Selfies at a Disadvantage? Why Photos Taken by Others Raise Your Match Rate',
    lead: 'People often say "no selfies," but few can explain why. This article explains why photos taken by someone else have the advantage, from both a psychological and a visual angle.',
    sections: [
      {
        h: 'The 3 Impressions a Selfie Gives Off',
        b: 'Distortion of the face from a lens held at arm\'s length, a lived-in background, and the unconscious impression that "there is no one to take a photo with you." These all work against you.',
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
    links: { 0: "Read which photos suit each type of app", 2: "Read how to choose sub photos and how many" },
    imageAlt: "Illustration: a woman in a caf\u00e9 scrolls a grid of profile photos on her phone; one smiling photo glows and catches her eye, with a stopwatch icon for the split-second first impression",
    title: 'Choosing a Main Photo for Pairs Without Mistakes: What Gets You More Likes',
    lead: 'From Pairs, one of the largest dating apps in Japan, to With and Omiai, the main photo matters just as much on every app. Here are the conditions for a main photo that gets more likes.',
    sections: [
      {
        h: 'A Main Photo Is Judged in Half a Second',
        b: 'Users swipe through a huge number of profiles, and the decision is instant. That is why the top priority is choosing a bright photo where your face is clearly visible and you are smiling naturally.',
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
    links: { 1: "See prices and the shoot flow in Nagoya", 2: "Read why a pro shoot need not look overdone" },
    imageAlt: "Illustration: a man compares a studio shoot (many coins) with an outdoor shoot (fewer coins, with a check mark) and picks the outdoor one",
    title: 'How Much Do Matchmaking and Profile Photos Cost? Tips for Keeping Costs Down in Nagoya',
    lead: 'How much does it cost to have a pro take your profile photos? This article explains typical prices for studio and on-location shoots, and how to keep costs down smartly in Nagoya.',
    sections: [
      {
        h: 'Studio Shoots Typically Cost ¥20,000–30,000',
        b: 'Studio matchmaking photos tend to be pricey once hair and makeup and a photo mount are included. The finish is careful, but the monotone backdrop can lack that "dating-app feel."',
      },
      {
        h: 'On-Location Shoots Start Around ¥7,800',
        b: 'On-location shoots, where the photographer comes to you out on the street, are reasonable because there is no studio fee. With natural-light shooting outdoors, you get photos with the ideal feel for dating apps.',
      },
      {
        h: 'Choose by Purpose: The Way to Avoid Mistakes',
        b: 'The right answer is to choose by purpose: a studio for omiai (arranged-meeting) photos, an on-location shoot for dating apps. PhotoMatch specializes in photos for apps, covering Nagoya and Gifu at ¥7,800 and up for 45 minutes.',
      },
    ],
  },
  gifu: {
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
    links: { 3: "Read the five checks for photos that do not match" },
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
    links: { 0: "Read: do professional photos put people off?" },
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
    imageAlt: "Illustration: a man walks along a tree-lined sidewalk, laughing with a female photographer holding a camera, a natural on-the-street shoot rather than a studio",
    title: 'Do Professional Photos Put People Off? A Photographer\'s Guide to Dating-App Photos That Do Not Look Overdone',
    lead: '"I do not have a single photo of myself." "Asking a friend to take dating-app photos is embarrassing." "But professional photos might look too polished and put people off." These are common worries when starting a dating app. Here are the answers from the photographer\'s side.',
    sections: [
      { h: 'What Puts People Off Is Not "Professional" but "Unnatural"', b: 'What people notice is not who took the photo, but whether it looks natural. A plain studio backdrop, a stiff front-facing pose, retouching that changes skin or face shape: shots like these look like publicity photos, stand out in the app and can seem overdone. A photo taken in a natural place with a natural expression makes a good impression, even when a pro took it.' },
      { h: 'What Makes a Pro Photo Look Natural', b: 'The aim is a photo that looks like a friend took it, but with the light and composition quietly right. Shoot in everyday places such as a café front, a street or a park, in natural light, wearing clean-cut everyday clothes. Rather than posed smiles, capture expressions that come out during conversation. Put these together and you get a photo that looks good without looking like you tried too hard.' },
      { h: 'No Photos at All? A Pro Shoot Is the Shortcut', b: 'Having zero photos is fine. Selfies distort faces easily, results vary when friends take them, and asking for retake after retake feels awkward. A pro shoot gives you a main photo and sub photos with different looks in one go. The less used to being photographed you are, the more you gain from having your position and gaze guided.' },
      { h: 'No Need to Feel Embarrassed About Asking', b: 'Booking a professional for dating-app photos is no longer unusual. The shoot is one-on-one with the photographer, so there is none of the awkwardness of asking someone you know. On the street, it simply looks like someone taking snapshots. For first-timers and people who dislike being photographed, the photographer talks you through each step on the day.', link: 'Read about the shoot day and natural smiles' },
      { h: 'PhotoMatch Shoots Are Designed Not to Look Overdone', b: 'PhotoMatch shoots take place in everyday settings such as streets and parks in Nagoya and Gifu, using natural light. Vetted photographers chat with you as they shoot, so your photos keep your own expressions rather than forced smiles. In 45 minutes, you get photos for both your main and sub slots. Even if you have no photos at all, feel free to start here.', link: 'See available slots' },
    ],
  },
  'howto-women': {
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
    links: { 1: "Read how to groom your hair, eyebrows and skin before a shoot" },
    imageAlt: "Illustration: a man in his late 30s in a navy knit over a white shirt smiles calmly on a tree-lined street, with sub photos of cooking and reading in a caf\u00e9",
    title: 'Dating-App Photos in Your 30s and 40s: Showing a Clean, Calm Look That Suits Your Age',
    lead: 'In your 30s and 40s, what people look for in your photos is less "youth" and more "does this person seem trustworthy?" Here is how to bring out, in photos, the appeal that comes with age.',
    sections: [
      { h: 'Aim for Your Best Self Now, Not a Younger One', b: 'Photos from years ago, or edits that remove wrinkles or reshape your face, backfire by creating a gap when you meet. The goal is not a photo that makes you look younger, but one where the current you looks your best. A calm, age-appropriate look actually comes across as reassuring in photos.' },
      { h: 'Cleanliness Comes Down to Hair, Skin and Fit', b: 'The older you get, the more differences in grooming show in photos. Get a haircut about a week before the shoot so it settles naturally. Tidying your eyebrows and moisturizing your skin alone changes the impression. Choose clothes that fit you, without pilling or wear.' },
      { h: 'Smart Casual Clothes Show Composure', b: 'Rather than chasing younger trends, go for classic smart casual pieces such as shirts, knitwear and jackets. Center your colors on white, navy, beige and gray. Fabrics with some texture look high-quality in photos too.', link: 'Read which colors and fits look best in photos' },
      { h: 'Use Sub Photos to Show a Settled Life and Your Personality', b: 'In your sub photos, include shots that show a calm, settled lifestyle, such as cooking, hobbies, travel or a café on your day off. Marriage-minded apps in particular put weight on sincerity and stability. Each app looks for different things, so choosing photos to suit the app you use also helps.', link: 'Read which photos suit each type of app' },
      { h: 'Leave Age-Appropriate Light and Expressions to a Pro', b: 'The direction and angle of natural light change how your skin and expression look. PhotoMatch shoots choose soft light at seasonal locations in Nagoya and Gifu. Because the photographer chats with you as they shoot, even people who dislike being photographed end up with natural expressions. In 45 minutes, you get both main and sub photos.', link: 'See available slots' },
    ],
  },
  'winter-photo': {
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
    title: 'Comparing Ways to Get Dating-App Photos in Nagoya: Selfies, Friends, Freelance Photographers, Studios and Photo Services',
    lead: 'You want dating-app photos in Nagoya but are not sure who to ask. Here is a rundown of each option\'s typical cost, who it suits, and what to check when choosing.',
    sections: [
      { h: 'First, the Options: Five Ways', b: 'Broadly, there are five ways to get dating-app photos: selfies, asking a friend, hiring a freelance photographer, going to a photo studio, or using a photo service that specializes in dating apps. Each balances cost, effort and results differently, so choose the one that fits you.' },
      { h: 'Selfies and Friends: Free, but with Limits', b: 'The biggest advantage is that they cost nothing. But selfies are taken from arm\'s length, which distorts your face and always looks self-taken. If you ask a friend, it feels awkward to ask for retake after retake, and results vary. People with few photos of themselves often get stuck here.', link: 'Read why selfies work against you' },
      { h: 'Freelance Photographers: Prices Vary Widely', b: 'You can find photographers working in Nagoya on skill-sharing sites or social media. Many shoot around Nagoya Station or Sakae, and prices range from a few thousand yen to over 10,000 yen. They are easy to book, but skill, number of photos delivered and familiarity with dating-app photos vary from person to person. Always check past work and reviews.' },
      { h: 'Photo Studios: Polished, but Can Look Stiff on Apps', b: 'Studios have proper lighting, so the finish is polished. The going rate is around 20,000 to 30,000 yen. The background tends to be a plain indoor backdrop, which can look formal, like a marriage-interview photo, on dating apps. Studios suit photos for marriage agencies.', link: 'Read about typical prices for profile photos' },
      { h: 'Dating-App Photo Services: Natural Photos That Work on Apps', b: 'These are on-location shoots that specialize in dating-app photos. Shooting outdoors in natural light while chatting brings out natural expressions, so your photos fit right in on the app. You can get main and sub photos together, shot with an eye to how they will look in the app.', link: 'See shoots, prices and meeting points in Nagoya' },
      { h: 'Five Things to Check When Choosing', b: '1) Number of photos delivered and the file format (easy to use on a phone?), 2) location (a natural outdoor background?), 3) the hours you can shoot (can you fit it in before or after work?) and how the day runs, 4) the photographer\'s track record and whether they are vetted, 5) whether reshoots or a guarantee are offered. Choosing on price alone often leaves you with few usable photos.' },
      { h: 'PhotoMatch Specializes in Dating-App Photos in Nagoya', b: 'PhotoMatch is an on-location shoot specializing in dating-app photos, with vetted photographers shooting at seasonal locations in Nagoya such as Meijo Park and Sakae. In 45 minutes, plans start at 7,800 yen for 20 smartphone photos (9,800 yen and up for DSLR). Shoots run from 6 am to 10 pm, so you can book before or after work. Photos are delivered within three business days, with a match-count guarantee. There is also a plan for marriage agencies.', link: 'See available slots' },
    ],
  },
  'omiai-with': {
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
