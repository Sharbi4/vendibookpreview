import { beginnerCourses } from './beginnerCourses';
export const lessons = [
  {
    name: 'Equip for your menu', image: 'burger-food-truck-prep-station',
    brief: 'Trace one order from cold storage to handoff. For each step, write down the appliance, its footprint, its utilities and how many portions it can handle in a rush.',
    question: 'Your griddle makes 8 burgers every 4 minutes. Lunch demand is 30 burgers every 15 minutes. What should you check before buying a second griddle?',
    choices: ['Whether prep and assembly keep pace with 2 burgers per minute', 'Whether the larger griddle matches your counter finish'],
    answer: 0, reason: 'The griddle already matches average demand on paper. Time the entire order, including restocking and cleaning, to find the slowest station.'
  },
  {
    name: 'Move through the kitchen', image: 'chef-cooking-food-truck-kitchen',
    brief: 'Tape the layout on the floor at full size. Mark the swing of each door and the space a cook occupies while bending or turning. Walk a lunch order through with a second person carrying an empty tray.',
    question: 'Two cooks fit in the aisle until the refrigerator opens across the exit. What should change?',
    choices: ['Keep the layout and open the fridge between orders', 'Move or reorient the fridge and repeat the walk-through'],
    answer: 1, reason: 'The usable aisle changes when equipment opens. Test the exit, restocking path and handoff under realistic service conditions.'
  },
  {
    name: 'Measure height and reach', image: 'food-truck-kitchen-handoff-inspection',
    brief: 'Measure from the finished floor to the lowest hood edge, light or shelf. Have the crew rehearse reaching, turning and lifting. Separately record exterior travel height including rooftop equipment.',
    question: 'The shell has 82 inches of headroom. A raised floor uses 2 inches and a fixture drops another 5. What clearance should you mock up at that point?',
    choices: ['80 inches', '75 inches', '82 inches'],
    answer: 1, reason: '82 minus 2 minus 5 leaves 75 inches at that fixture. Repeat at each station and confirm installation clearances with the builder.'
  },
  {
    name: 'Plan generator loads', image: 'food-trailer-shore-power-cafe',
    brief: 'List the running watts for equipment used together and the starting watts for motors. Check both continuous and surge ratings with your installer. Plan an approved outdoor generator location with exhaust away from openings and people.',
    question: 'Other appliances draw 2,000 W. Your fridge draws 400 W running and 1,200 W total while starting. What demand occurs as it starts?',
    choices: ['2,400 W', '3,600 W', '3,200 W'],
    answer: 2, reason: 'Add 2,000 W and the 1,200 W starting draw. Once running, the total falls to 2,400 W. This example is a load estimate, not a generator specification.'
  },
  {
    name: 'Choose a service site', image: 'coffee-truck-serving-window-parked-lot',
    brief: 'Visit during your planned service hours. Sketch the ordering line, pickup line, vehicle access and waste route. Ask the operator about fees, power, water, restrooms and permission to vend.',
    question: 'A market charges $120 per day. Each meal contributes $6 after ingredients and packaging. How many meals cover the site fee alone?',
    choices: ['20 meals', '12 meals', '72 meals'],
    answer: 0, reason: 'Divide $120 by $6. Your full break-even target also needs to cover labor, fuel and the rest of your operating costs.'
  },
  {
    name: 'Maintain the equipment', image: 'food-truck-cold-prep-containers-counter',
    brief: 'Create a service log with the model, manual, inspection interval, last service and person responsible. Before opening, check equipment condition and record refrigeration temperatures under your food safety plan.',
    question: 'The cooler reading is drifting upward over several shifts. What is the best next step?',
    choices: ['Wait for it to stop cooling completely', 'Verify the reading, follow the food safety plan and arrange service'],
    answer: 1, reason: 'A trend can reveal a developing fault. Record the reading and corrective action, protect the food and have a qualified technician assess the equipment.'
  },
  {
    name: 'Prepare for permits', image: 'food-truck-street-service-window-new-york',
    brief: 'Build a folder for each city where you intend to trade. Ask the local health, fire and vending authorities which reviews apply to your menu, vehicle and site. Track documents, inspection dates, renewals and written approvals.',
    question: 'A second city invites you to an event. What should you verify before committing?',
    choices: ['Whether the organizer likes your menu', 'Whether your first permit has time left', 'Which local and event approvals apply at this address'],
    answer: 2, reason: 'Take the site address, service dates, menu and equipment list to the local authorities. Record their answers and who owns each next step.'
  }
, ...beginnerCourses];

export const studios = [
  { id:'menu-capacity', category:'Equipment', minutes:6, outcome:'Size your cook line for the busiest fifteen minutes.', stations:['Cold prep','Griddle','Handoff'], notes:[
    'Start with tickets. If the lunch rush brings 30 orders in 15 minutes, every station needs to average two orders a minute. Count portions on tickets with multiple items.',
    'Time three consecutive batches with a stopwatch. Include loading, recovery and scraping. Eight portions in four minutes is two per minute before delays.',
    'Run the same tickets through assembly. If wrapping takes 45 seconds per order, one wrapper finishes only 20 in 15 minutes. Test a second assembly position before buying another griddle.'], takeaway:'Time a real order at all three stations. Record portions per minute and circle the slowest station.' },
  { id:'kitchen-flow',category:'Layout',minutes:7,outcome:'Walk two people and one order through a full-size layout.',stations:['Receive','Turn','Pass'],notes:[
    'Tape the finished cabinet faces on the floor. Include handles and projecting ledges. Walk from the delivery door to storage with a loaded crate.',
    'Open the fridge door while a second person carries an empty tray. Mark the pinch point at the widest part of the tray and measure the remaining passage.',
    'Simulate a pickup while someone restocks. Count crossings, then rotate one workstation and repeat. Keep the version that removes a crossing and preserves access to the exit.'],takeaway:'Photograph the mock-up with doors open and mark the narrowest usable passage for builder review.' },
  { id:'working-height',category:'Layout',minutes:5,outcome:'Measure usable headroom from the finished floor.',stations:['Finished floor','Low fixture','Work surface'],notes:[
    'Build up a sample of the actual floor layers. An interior shell measurement taken before the floor goes in overstates usable height.',
    'Measure vertically under each light, shelf and hood edge. An 82-inch shell minus two inches of floor and five of fixture leaves 75 inches at that spot.',
    'Mock up the counter and overhead obstruction with cardboard. Have the actual crew reach, turn and lift an empty stockpot. Record where visibility or movement breaks down.'],takeaway:'Give the builder a station-by-station height sheet and keep exterior travel height on a separate line.' },
  { id:'generator-loads',category:'Utilities',minutes:7,outcome:'Separate steady demand from a compressor starting surge.',stations:['Base load','Motor start','Service load'],notes:[
    'Read each appliance plate and manual. List running watts beside total starting watts. Mark which appliances could be on at the same time.',
    'Build a startup snapshot. If other loads total 2,000 W and the compressor draws 1,200 W during startup, that instant requires 3,200 W.',
    'Build a second snapshot after startup. A 400 W running compressor brings this example down to 2,400 W. Give both snapshots to your installer to check circuits and generator ratings.'],takeaway:'Bring both load snapshots and appliance manuals to the installer before choosing equipment.' },
  { id:'site-economics',category:'Operations',minutes:6,outcome:'Work out how many meals a vending site must sell.',stations:['Order point','Production','Pickup'],notes:[
    'Count actual orders at a comparable service window. Foot traffic alone cannot tell you how many customers will buy during your shift.',
    'Subtract variable costs from menu price. A $10 meal with $4 in ingredients and packaging contributes $6 toward the shift.',
    'Divide the $120 site fee by $6 to get 20 meals. Adding $90 of labor and $30 of fuel raises the shift target to 40 meals. Check that the line can serve that many.'],takeaway:'Price a quiet shift and a busy shift in the notebook, then compare your assumptions to actual orders.' },
  { id:'equipment-care',category:'Operations',minutes:5,outcome:'Turn recurring checks into a usable maintenance record.',stations:['Cold station','Cook line','Service log'],notes:[
    'Identify each appliance by model and serial number. Find its manual and record who owns the opening check and when service is due.',
    'Compare readings at the same point in the shift. A change after loading a cooler has a different context from a rise before opening.',
    'Write down the observation, time and action. For a cooling problem, follow the food safety plan and have a qualified technician assess the unit. Assign someone to verify the corrective action.'],takeaway:'Create one log entry with a reading, context, responsible person and next check.' },
  { id:'permit-planning',category:'Planning',minutes:6,outcome:'Build a backwards plan for a new operating location.',stations:['Menu review','Vehicle review','Site approval'],notes:[
    'Prepare a one-page packet with the address, service date, menu and equipment. A change in cooking method can change which reviews apply.',
    'Ask the local offices and organizer which approvals cover this truck at this address. Record the contact, required document and dependency for each answer.',
    'Work backwards from opening. With a sample 21-day review and seven days for corrections, start at least 28 days ahead. Confirm real lead times locally before taking a deposit.'],takeaway:'Give every approval an owner, a due date and a place to store written confirmation.' }
, ...beginnerCourses];
