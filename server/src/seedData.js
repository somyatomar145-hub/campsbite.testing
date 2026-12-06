export const CANTEENS = [
  {
    id: 'suto',
    name: 'SUTO',
    location: 'Near Academic Block B',
    description: 'Quick bites, Maggi, sandwiches, and evening chai.',
    timing: '9:00 AM – 5:30 PM'
  },
  {
    id: 'main-canteen',
    name: 'Main Canteen',
    location: 'Central Campus Courtyard',
    description: 'Full lunch meals, thalis, rolls, and South Indian.',
    timing: '8:30 AM – 6:00 PM'
  },
  {
    id: 'nescafe',
    name: 'Nescafe',
    location: 'Main Lawn Kiosk',
    description: 'Hot and cold coffee, shakes, Maggi, and quick snacks.',
    timing: '9:00 AM – 5:00 PM'
  }
];

export const MENU_ITEMS = [
  // SUTO
  { canteen_id: 'suto', name: 'Masala Poha', category: 'Breakfast', price: 35, available: 1 },
  { canteen_id: 'suto', name: 'Bun Maska & Chai', category: 'Snacks', price: 40, available: 1 },
  { canteen_id: 'suto', name: 'Cheese Maggi', category: 'Snacks', price: 55, available: 1 },
  { canteen_id: 'suto', name: 'Grilled Veg Sandwich', category: 'Snacks', price: 60, available: 1 },
  { canteen_id: 'suto', name: 'Peri Peri Fries', category: 'Snacks', price: 70, available: 1 },
  { canteen_id: 'suto', name: 'Cold Coffee', category: 'Beverages', price: 65, available: 1 },
  { canteen_id: 'suto', name: 'Paneer Puff', category: 'Snacks', price: 35, available: 0 },

  // Main Canteen
  { canteen_id: 'main-canteen', name: 'Samosa Plate (2 pcs)', category: 'Snacks', price: 30, available: 1 },
  { canteen_id: 'main-canteen', name: 'Masala Dosa', category: 'South Indian', price: 65, available: 1 },
  { canteen_id: 'main-canteen', name: 'Chole Bhature', category: 'Meals', price: 70, available: 1 },
  { canteen_id: 'main-canteen', name: 'Paneer Kathi Roll', category: 'Rolls', price: 80, available: 1 },
  { canteen_id: 'main-canteen', name: 'Veg Lunch Thali', category: 'Meals', price: 90, available: 1 },
  { canteen_id: 'main-canteen', name: 'Fried Rice & Manchurian', category: 'Meals', price: 95, available: 1 },
  { canteen_id: 'main-canteen', name: 'Rajma Chawal Bowl', category: 'Meals', price: 75, available: 0 },

  // Nescafe
  { canteen_id: 'nescafe', name: 'Classic Hot Coffee', category: 'Beverages', price: 30, available: 1 },
  { canteen_id: 'nescafe', name: 'Classic Masala Maggi', category: 'Snacks', price: 45, available: 1 },
  { canteen_id: 'nescafe', name: 'Chocolate Brownie', category: 'Bakery', price: 55, available: 1 },
  { canteen_id: 'nescafe', name: 'Iced Cappuccino', category: 'Beverages', price: 60, available: 1 },
  { canteen_id: 'nescafe', name: 'Corn & Cheese Sandwich', category: 'Snacks', price: 65, available: 1 },
  { canteen_id: 'nescafe', name: 'Chocolate Frappe', category: 'Beverages', price: 85, available: 1 },
  { canteen_id: 'nescafe', name: 'KitKat Shake', category: 'Beverages', price: 90, available: 1 }
];

export const SAMPLE_ORDERS = [
  {
    order_number: 'CB-1001',
    canteen_id: 'suto',
    student_name: 'Aarav Sharma',
    student_id: 'LNCT23CS042',
    pickup_time: '12:45 PM',
    status: 'Ready for Pickup',
    items: [
      { itemName: 'Cheese Maggi', quantity: 1 },
      { itemName: 'Cold Coffee', quantity: 1 }
    ]
  },
  {
    order_number: 'CB-1002',
    canteen_id: 'suto',
    student_name: 'Priya Verma',
    student_id: 'LNCT23EC019',
    pickup_time: '1:00 PM',
    status: 'Preparing',
    items: [
      { itemName: 'Grilled Veg Sandwich', quantity: 2 },
      { itemName: 'Bun Maska & Chai', quantity: 1 }
    ]
  },
  {
    order_number: 'CB-1003',
    canteen_id: 'main-canteen',
    student_name: 'Rohan Patel',
    student_id: 'LNCT22ME088',
    pickup_time: '1:00 PM',
    status: 'Placed',
    items: [
      { itemName: 'Veg Lunch Thali', quantity: 1 },
      { itemName: 'Samosa Plate (2 pcs)', quantity: 1 }
    ]
  },
  {
    order_number: 'CB-1004',
    canteen_id: 'main-canteen',
    student_name: 'Ananya Dubey',
    student_id: 'LNCT24CS115',
    pickup_time: '12:30 PM',
    status: 'Collected',
    items: [
      { itemName: 'Chole Bhature', quantity: 1 }
    ]
  },
  {
    order_number: 'CB-1005',
    canteen_id: 'nescafe',
    student_name: 'Kunal Tiwari',
    student_id: 'LNCT23IT064',
    pickup_time: '1:15 PM',
    status: 'Preparing',
    items: [
      { itemName: 'Chocolate Frappe', quantity: 1 },
      { itemName: 'Corn & Cheese Sandwich', quantity: 1 }
    ]
  },
  {
    order_number: 'CB-1006',
    canteen_id: 'nescafe',
    student_name: 'Sneha Joshi',
    student_id: 'LNCT24CS027',
    pickup_time: '1:30 PM',
    status: 'Placed',
    items: [
      { itemName: 'Classic Hot Coffee', quantity: 2 },
      { itemName: 'Chocolate Brownie', quantity: 1 }
    ]
  }
];
