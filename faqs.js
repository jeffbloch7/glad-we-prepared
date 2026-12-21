/* Glad We Prepared: common questions for each how-to guide.
   Plain data: edit freely. Keys match guide ids in app.js (GUIDES).
   Every answer restates facts already in that guide and its sources,
   so keep them in step when a guide changes.
   Shown at the end of each guide, in the planner and on guides/<slug>.html,
   where they are also labeled as an FAQ for search engines. */
const GUIDE_FAQS = {
  cash: [
    ['Do ATMs and credit cards work during a disaster?', 'Not always. Ready.gov warns that ATMs and credit cards may not work during a disaster, and stores, gas stations and pharmacies may take only cash when power or networks are down.'],
    ['How much cash should I keep at home for emergencies?', 'Keep a small amount in a safe place, mostly in small bills, because shops may not be able to make change. Then build a small emergency savings fund and add to it when you can.'],
    ['What is a good backup if my bank or payment app goes down?', 'Keep a card from a second bank or credit union, not just a second card from the same bank. Payment apps like Venmo, Zelle, Cash App and Apple Pay depend on the same banks and networks, so don\'t rely on only one.'],
    ['Which documents should I keep copies of?', 'Photo ID, birth certificates and Social Security cards, insurance policies, mortgage or lease records, recent tax returns, insurance cards and medicine lists. Keep copies on a drive or in secure cloud storage, plus paper copies in a waterproof bag.']
  ],
  cell: [
    ['Can I call 911 if my cell service is down?', 'Try anyway. If your phone shows "SOS" or "SOS only," it may still reach 911 through another network. If it won\'t connect, use a landline, a neighbor\'s phone on a different carrier, or go to a fire or police station.'],
    ['How do I make calls without cell service?', 'Connect to Wi-Fi and turn on Wi-Fi calling in your phone\'s settings. Calls and texts can then go over home or public Wi-Fi.'],
    ['Why should I check my Wi-Fi calling emergency address?', 'Wi-Fi 911 calls use the emergency (E911) address you entered when you turned on Wi-Fi calling. If it is wrong, help could be sent to the wrong place.'],
    ['Are cell outage refund texts real?', 'Be careful. Scammers follow big outages with fake "refund" or "service credit" messages. Get credits only through your carrier\'s official app or website.']
  ],
  pharmacy: [
    ['What should I do if my pharmacy is hit by a cyberattack?', 'Call ahead, bring your prescription bottles or numbers, and ask for the cash price if insurance can\'t be processed. Keep every receipt and ask how to get paid back later.'],
    ['Can I get an emergency refill if my pharmacy system is down?', 'Many states let pharmacists give a short emergency supply. Learn your state\'s rules now, and know a second pharmacy nearby, ideally a different chain.'],
    ['Should I ration my medicine during an outage?', 'No. Don\'t skip or ration important medicines on your own. Ask a pharmacist or doctor what is safe.'],
    ['What should I do if my hospital or doctor had a data breach?', 'Watch your mail and email for breach notices and consider a credit freeze. Never give your Social Security, Medicare or card number to someone who called you; hang up and call the number on your insurance card.']
  ],
  appsdown: [
    ['How do I know if an app outage is just me?', 'Try another app or website, or ask someone nearby. Big outages usually make the news within minutes, and the company\'s official status page or social media account will post updates.'],
    ['Should I reset my password or reinstall the app during an outage?', 'No. That rarely helps and can lock you out. Most big outages are fixed within hours, so wait it out where you can.'],
    ['How do I prepare for apps and cloud services going down?', 'Print boarding passes and reservations, save two-step sign-in backup codes on paper, keep two ways to pay, and keep key documents on paper or a drive at home, not only in the cloud.'],
    ['Will a company call me to fix an outage?', 'No. Real companies don\'t call to fix an outage, and they never ask for remote access to your computer, gift cards or crypto. Anyone offering to fix it for you is a scammer.']
  ],
  contact: [
    ['Should I call or text during an emergency?', 'Text unless you are in danger. Texts often get through when calls don\'t, and they keep lines free. Keep calls short, don\'t keep redialing, and save 911 for real emergencies.'],
    ['Why pick an out-of-town contact?', 'During a local disaster it can be easier to reach someone who is out of town. Everyone in the family checks in with that one person.'],
    ['How do I get news when the internet is down?', 'Use a battery, solar or hand-crank radio, and listen to local radio or TV for instructions.'],
    ['How can I make my phone battery last in an outage?', 'Turn on battery saver, turn devices off when you don\'t need them, and charge phones and power banks as soon as bad weather is forecast.']
  ],
  backup: [
    ['What is the best way to back up photos and files?', 'Keep your files in three places: your device, an external drive, and a second copy somewhere else, such as a cloud service or a drive at a relative\'s house. Keep at least one copy unplugged.'],
    ['Why unplug my backup drive?', 'Ransomware can lock any drive that stays plugged in. Unplug the drive when the backup finishes and store it away from the computer.'],
    ['Should I pay a ransomware demand?', 'No. The FBI does not support paying a ransom, and paying doesn\'t guarantee you get your files back. Disconnect from the internet, report it at ic3.gov, and restore from your backup.'],
    ['How often should I back up?', 'On a schedule, such as the first of every month. Check that the backup finished, and once a year try opening a few files from it.']
  ],
  locked: [
    ['How do I get back into a hacked email or social media account?', 'Use the official account recovery page for that site. Once you are in, change your password, sign out of all devices, and turn on two-step sign-in.'],
    ['What should I check after getting my account back?', 'Make sure the recovery email and phone number are yours, look for email forwarding rules you didn\'t set, and check for posts or messages you didn\'t send.'],
    ['Should I pay someone to recover my account?', 'No. Never pay someone who offers to "recover" your account. Use only the official recovery pages.'],
    ['If my email was hacked, is my bank at risk?', 'It can be, because hackers use email to reset other passwords. Change your bank passwords too.']
  ],
  bankhack: [
    ['Does FDIC insurance cover money stolen by hackers?', 'No. FDIC insurance protects your money if your bank fails. The FDIC says it does not protect against losses due to theft or fraud. For personal accounts, a rule called Regulation E may limit your loss if you report it fast.'],
    ['How fast do I need to report a hacked bank account?', 'Within 2 business days of finding out, your loss is capped at $50. After that it can be up to $500, and if you don\'t report within 60 days after your statement shows the problem, you could lose everything taken after that.'],
    ['Are wire transfers and business accounts protected?', 'Not by Regulation E. Bank wires are left out, and the rule covers only personal, family and household accounts, so accounts for a small business, LLC or rental property get none of its federal limits.'],
    ['Should I keep my money in more than one bank?', 'It helps. Use at least two separate banks, with one local bank or credit union you can visit, and keep only about 30 to 45 days of bill money in everyday checking.']
  ],
  scammed: [
    ['What should I do first if a scammer took my money?', 'Call the company you paid through right away and ask them to reverse the payment, using the number on your card or in the official app. Then report it at ReportFraud.ftc.gov and ic3.gov.'],
    ['Can I get money back from Zelle, Venmo or a bank transfer?', 'Ask. For a bank transfer or Zelle, call your bank or credit union and ask them to reverse it. For Venmo, Cash App or PayPal, report it in the app and ask for a reversal.'],
    ['What if I paid a scammer with a gift card?', 'Call the number on the card, say a scammer got the number and PIN, and ask for a refund. Keep the card and the receipt.'],
    ['Can someone help me recover lost money for a fee?', 'Be very careful. Anyone who promises to get your money back for a fee is likely a second scammer.']
  ],
  idtheft: [
    ['What is the first step if my identity is stolen?', 'Report it at IdentityTheft.gov, the FTC\'s site. You get a free, personal recovery plan and can track your progress.'],
    ['Should I freeze my credit after identity theft?', 'Yes. Freeze your credit at all three bureaus: Equifax, Experian and TransUnion. It is free.'],
    ['How do I find accounts opened in my name?', 'Get your free credit reports and look for accounts you don\'t recognize, and check bank and card statements for charges you didn\'t make.'],
    ['Will the government call me about identity theft?', 'No. Government agencies will not call, text or email you asking for money or your Social Security number to "fix" identity theft. That is a scam.']
  ],
  freeze: [
    ['Does freezing my credit cost money or hurt my score?', 'No. A credit freeze is free to place and to lift, and it does not hurt your credit score.'],
    ['Do I have to freeze my credit at all three bureaus?', 'Yes. You must contact Equifax, Experian and TransUnion separately. Each one gives you a login or PIN that you need to lift the freeze.'],
    ['What is the difference between a credit freeze and a fraud alert?', 'A freeze blocks new credit until you lift it and is the strongest option. A fraud alert asks lenders to check with you first, lasts one year, and you only contact one bureau, which tells the other two.'],
    ['How do I apply for a loan if my credit is frozen?', 'Ask the lender which bureau it uses, lift the freeze at that one bureau for a day or two, then freeze it again.']
  ],
  wikipedia: [
    ['Can I download all of Wikipedia to use offline?', 'Yes. The free Kiwix app lets you download Wikipedia to a phone, laptop or drive and read it with no internet.'],
    ['How big is an offline copy of Wikipedia?', 'About 2 GB for the medicine-only WikiMed, about 12 GB for the mini version, about 50 GB for every article without pictures, and about 120 GB for everything with pictures.'],
    ['How do I put offline Wikipedia on a USB drive?', 'Save the .zim file to the drive and open it with Kiwix\'s "Open file" button. Format the drive as exFAT, because FAT32 can\'t hold files bigger than 4 GB.'],
    ['Does offline Wikipedia update itself?', 'No. Download a fresh copy once a year or so, then delete the old one to free space.']
  ],
  car: [
    ['Can I charge my phone in my car during a power outage?', 'Yes. Use the car\'s USB port or a USB adapter in the 12-volt socket, with the car outside, never in a garage, even with the door open.'],
    ['Will charging a phone drain my car battery?', 'Phones charged for short stretches with the engine off are usually fine. Run the engine for a laptop or several devices, and start it if the car warns of a low battery.'],
    ['How do I charge a laptop in my car?', 'Use a USB-C car charger rated 60 watts or more if your laptop charges by USB-C. Otherwise use a small power inverter, about 150 watts, in the 12-volt socket.'],
    ['What are the signs of carbon monoxide poisoning?', 'Headache, dizziness, weakness, upset stomach or confusion. Get to fresh air and call 911.']
  ],
  generator: [
    ['How far from the house should a generator be?', 'Outdoors only, more than 20 feet from windows, doors and vents, and out of rain and snow. Never run one inside a home, garage, basement or shed.'],
    ['Can I plug a generator into a wall outlet?', 'No. This "backfeeds" the power lines and can kill a utility worker or a neighbor. Use a transfer switch or interlock installed by a licensed electrician.'],
    ['How do I run a well pump on a generator?', 'Most well pumps are wired straight into the electric panel, so they need a transfer switch or interlock. Ask a licensed electrician to size the generator from the pump\'s label, since motors need extra power to start.'],
    ['How much propane does a generator use?', 'Generac lists about 1 gallon an hour at half load for a 10 kW standby unit, and about 2.5 gallons an hour for a 22 kW unit. Check your own model\'s label.']
  ],
  freezer: [
    ['How long does food stay cold in a fridge without power?', 'A closed refrigerator keeps food cold for about 4 hours. Keep the doors closed as much as you can.'],
    ['How long does a freezer stay frozen without power?', 'A full freezer holds its temperature for about 48 hours, and a half-full one for about 24 hours, if you keep the door closed.'],
    ['What food should I throw out after a power outage?', 'If the power was out more than 4 hours, throw away refrigerated meat, poultry, fish, eggs, milk and leftovers, and anything with an unusual smell, color or texture. When in doubt, throw it out.'],
    ['Can I refreeze food after a power outage?', 'Yes, if it still has ice crystals or is 40°F or colder. Never taste food to check whether it is safe.']
  ],
  water: [
    ['How long should I boil water to make it safe?', 'Bring it to a rolling boil for 1 minute. Above 5,000 feet, boil for 3 minutes.'],
    ['How much bleach do I add to purify water?', 'Use 8 drops of plain, unscented 6% bleach per gallon, or 6 drops if it is 8.25%. Stir and wait 30 minutes. Double the drops if the water is cloudy, colored or very cold.'],
    ['Is rainwater safe to drink?', 'Not without treatment. Roofs and gutters carry bird droppings and debris, so always boil or disinfect rainwater first.'],
    ['Does boiling remove chemicals from water?', 'No. Boiling and bleach kill germs, but no home method removes fuel, chemicals or algae toxins. Find another source.']
  ],
  heat: [
    ['How do I stay warm when the power is out in winter?', 'Gather in one room, close off the others, stuff towels under doors, dress in layers with a hat, and use blankets and sleeping bags. If it gets too cold, go to a warming center or a friend\'s home.'],
    ['Is it safe to use a gas stove or oven for heat?', 'No. The CDC says turning on the stove for heat is not safe. Never heat your home with a gas stove, oven, grill, camp stove or generator.'],
    ['What are the signs of hypothermia?', 'In adults: shivering, exhaustion, confusion, fumbling hands, memory loss, slurred speech or drowsiness. In babies: bright red, cold skin and very low energy. A body temperature below 95°F needs medical care right away.'],
    ['Are space heaters safe during an outage?', 'Use electric space heaters with automatic shut-off, and keep them at least 3 feet from curtains, furniture and bedding. Put a carbon monoxide alarm near where people sleep.']
  ],
  medical: [
    ['How do I keep insulin cold during a power outage?', 'Keep it in a cooler with ice, without letting it freeze. Check the label or ask your pharmacist how long yours can stay at room temperature.'],
    ['What should I do if someone depends on powered medical equipment?', 'Charge devices and backup batteries as soon as a storm is forecast. If you have no backup power, move early to a place that has power, and call 911 in an emergency.'],
    ['How much medicine should I keep on hand for emergencies?', 'At least a 7-day supply, plus a printed list of medicines, doses, doctors and your pharmacy.'],
    ['Does my power company need to know about medical equipment?', 'Ask. Some power companies keep a list of customers who rely on medical equipment.']
  ],
  cook: [
    ['How can I cook when the power is out?', 'Use a propane camp stove or a gas or charcoal grill, outdoors only, away from the house. Never use them in a garage, porch or tent.'],
    ['What can I eat without cooking?', 'Canned tuna, chicken and beans, peanut butter, crackers, cereal with shelf-stable milk, dried fruit and nuts. Many canned foods are already cooked and can be eaten cold.'],
    ['Which food should I eat first in an outage?', 'Eat perishable food from the refrigerator first, then the freezer, then the pantry.'],
    ['Is it safe to use a grill indoors near an open window?', 'No. Grills and camp stoves give off carbon monoxide. Never use them indoors.']
  ],
  cool: [
    ['How do I stay cool without air conditioning?', 'Go somewhere with air conditioning. Dial 2-1-1 to find a cooling center. Drink water through the day, and cool down with a cool bath, shower or wet cloths.'],
    ['Do fans help in extreme heat?', 'Only when it is below 90°F indoors. Above 90°F, a fan can raise your body temperature.'],
    ['What is the difference between heat exhaustion and heat stroke?', 'Heat exhaustion brings heavy sweating, cold, pale, clammy skin and weakness; cool down and sip water. Heat stroke means a body temperature of 103°F or higher with hot red skin or confusion; call 911 right away.'],
    ['Should I give water to someone with heat stroke?', 'No. Call 911, move them somewhere cooler and cool them with wet cloths or a cool bath, but do not give them anything to drink.']
  ],
  smoke: [
    ['Do cloth masks protect against wildfire smoke?', 'No. If you must go outside, wear an N95. Cloth masks don\'t stop smoke.'],
    ['How do I make a clean air room for wildfire smoke?', 'Close the windows, doors and blinds in one room and run a portable air cleaner that doesn\'t make ozone. A box fan with a MERV 13 furnace filter taped to it works too.'],
    ['Where can I check air quality?', 'At AirNow.gov. It can change a lot during the day.'],
    ['Who is most at risk from wildfire smoke?', 'Children and teens, adults over 65, pregnant women, and anyone with heart or lung disease such as asthma or COPD. Get medical help for trouble breathing or chest pain.']
  ],
  flood: [
    ['Is it safe to walk into a flooded basement?', 'Not if the power might be on. If you can reach the main breaker from a dry spot, turn the power off. If you would have to walk through water, call an electrician.'],
    ['How do I get water out of a flooded basement?', 'Once the electricity is safe, use a wet-dry shop vacuum, a transfer pump or a sump pump. Run gas-powered pumps outdoors only.'],
    ['How do I prevent mold after a flood?', 'Dry everything as soon as possible with open windows, fans and dehumidifiers. If the house was closed up for several days, assume there is mold and air it out first.'],
    ['What should I do if I smell gas after flooding?', 'Leave right away and call the gas company from outside. Don\'t flip any switches.']
  ],
  evacuate: [
    ['What should I take when I evacuate?', 'Only what you need: phone, chargers, medicines, ID, cash and your car emergency kit. Bring your pets.'],
    ['Can I bring my pets to an evacuation shelter?', 'Some shelters only accept service animals, so line up pet-friendly hotels, friends or family in advance. Pack food, water, medicine, a leash or carrier and a photo of each pet.'],
    ['How much moving water can carry away a car?', 'About 12 inches of rushing water can carry away most cars, and 6 inches of fast-moving water can knock an adult off their feet. Turn around, don\'t drown.'],
    ['Should I turn off utilities before evacuating?', 'If there is time, turn off the gas, electricity and water, and unplug appliances.']
  ],
  tornado: [
    ['Where is the safest place in a house during a tornado?', 'A basement, or a small room without windows on the lowest floor, such as a center hallway, bathroom or closet. Get under something sturdy and protect your head and neck.'],
    ['Is a mobile home safe in a tornado?', 'No. Go to a nearby sturdy building, ideally one with a basement.'],
    ['What should I do if I am driving when a tornado hits?', 'Don\'t try to outrun it. Drive to the closest shelter. If you can\'t reach one, get down in the car and cover your head, or lie flat in a ditch. Stay away from overpasses and bridges.'],
    ['Why protect your head in a tornado?', 'Head injuries are a common cause of tornado deaths. Cover your head and neck with a blanket, mattress or even your arms.']
  ],
  quake: [
    ['What should you do during an earthquake?', 'Drop to your hands and knees, cover your head and neck with your arms, and hold on to sturdy furniture until the shaking stops.'],
    ['Should I stand in a doorway during an earthquake?', 'No. Don\'t stand in a doorway and don\'t run outside. Drop, cover and hold on instead.'],
    ['What do I do if an earthquake happens while I am in bed?', 'Stay there and cover your head and neck with a pillow.'],
    ['Is tap water safe after an earthquake?', 'It may not be after a strong quake. Use stored water, or treat it by boiling or with bleach.']
  ],
  travel: [
    ['What should I do before traveling abroad in case of a disaster?', 'Enroll free in the State Department\'s Smart Traveler Enrollment Program (STEP) at step.state.gov, read the travel advisory, carry at least 5 days of medicine, and download offline maps.'],
    ['Is a U.S. government evacuation free?', 'No. You sign a promise to repay, usually about the cost of a commercial ticket, and it usually takes you to a nearby safe place, not home.'],
    ['How do I contact the State Department in an emergency abroad?', 'Call 1-888-407-4747 from the U.S. or Canada, or +1-202-501-4444 from overseas. For police or ambulances, call local emergency numbers.'],
    ['What are the warning signs of a tsunami?', 'A strong or long earthquake, the ocean suddenly draining away or rising fast, or a loud roar from the sea. Go to high ground or inland right away; don\'t wait for an official warning.']
  ]
};
