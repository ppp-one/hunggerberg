
// Comprehensive allergen detection
const allergenPatterns = {
    'gluten': /\b(gluten|wheat|barley|rye|oats|spelt)\b/gi,
    'nuts': /\b(nuts?|almonds?|hazelnuts?|walnuts?|pecans?|cashews?|pistachios?|brazil\s*nuts?|macadamia|peanuts?|tree\s*nuts?)\b/gi,
    'dairy': /\b(dairy|milk|lactose|cheese|butter|cream|yogh?urt|casein|whey)\b/gi,
    'eggs': /\b(eggs?|egg\s*white|egg\s*yolk|albumin|lecithin)\b/gi,
    'soy': /\b(soy|soya|soybeans?|soja|edamame)\b/gi,
    'fish': /\b(fish|salmon|tuna|cod|halibut|sardines?|anchovies|mackerel)\b/gi,
    'shellfish': /\b(shellfish|shrimp|prawns?|lobster|crab|mussels?|oysters?|scallops?|clams?|crustaceans?)\b/gi,
    'sesame': /\b(sesame|tahini)\b/gi,
    'celery': /\bcelery\b/gi,
    'mustard': /\bmustard\b/gi,
    'sulphites': /\b(sulphites?|sulfites?|sulfur\s*dioxide)\b/gi
};

// Function to highlight allergens only in Allergen sections
function highlightAllergens() {
    console.log('Starting allergen highlighting (Allergens sections only)...');

    // Remove existing counters first
    document.querySelectorAll('.allergen-counter').forEach(counter => counter.remove());

    // Find all allergen specification sections
    const allergenSections = document.querySelectorAll('.cp-menu__spec');
    let processedSections = 0;

    allergenSections.forEach(section => {
        const subtitle = section.querySelector('.cp-menu__subtitle');

        // Only process sections that are specifically about allergens
        if (subtitle && subtitle.textContent.toLowerCase().includes('allergen')) {
            processedSections++;
            // console.log(`Processing allergen section: ${subtitle.textContent}`);

            // Get the paragraph containing allergen information
            const allergenParagraph = section.querySelector('.cp-menu__paragraph');
            if (allergenParagraph) {
                // Create a tree walker specifically for this allergen paragraph
                const walker = document.createTreeWalker(
                    allergenParagraph,
                    NodeFilter.SHOW_TEXT,
                    null,
                    false
                );

                const textNodes = [];
                let node;

                while (node = walker.nextNode()) {
                    // Skip if already processed
                    if (node.parentNode && (node.parentNode.classList.contains('allergen-highlight') ||
                        node.parentNode.closest('.allergen-highlight'))) {
                        continue;
                    }

                    const text = node.nodeValue;
                    if (text && text.trim()) {
                        // Check if this text contains any allergens
                        let hasAllergens = false;
                        for (const allergen in allergenPatterns) {
                            allergenPatterns[allergen].lastIndex = 0;
                            if (allergenPatterns[allergen].test(text)) {
                                hasAllergens = true;
                                // console.log(`Found ${allergen} in allergen section: "${text.trim()}"`);
                                break;
                            }
                        }
                        if (hasAllergens) {
                            textNodes.push(node);
                        }
                    }
                }

                // Analyze text nodes for counting (no visual highlighting)
                textNodes.forEach(textNode => {
                    const text = textNode.nodeValue;
                    if (text && text.trim()) {
                        // Check for allergen patterns for counting purposes only
                        for (const [allergenType, pattern] of Object.entries(allergenPatterns)) {
                            pattern.lastIndex = 0;
                            const matches = text.match(pattern);
                            // if (matches) {
                            // console.log(`Found ${allergenType} in allergen section (counting only):`, matches);
                            // Note: We're not modifying the text, just logging for counting
                            // }
                        }
                    }
                });
            }
        }
    });

    // console.log(`Processed ${processedSections} allergen sections`);

    // Add counters to each menu section
    addAllergenCounters();
}

// Function to add allergen counters to each menu section
function addAllergenCounters() {
    // Find all individual menu items (cp-menu divs) across all restaurants
    const individualMenus = document.querySelectorAll('.cp-menu');
    // console.log(`Found ${individualMenus.length} individual menu items`);

    let totalMenusWithAllergens = 0;
    let totalMenusAnalyzed = 0;

    // Track allergen counts per restaurant
    const restaurantAllergenCounts = new Map();

    individualMenus.forEach((menu, index) => {
        // Find which restaurant this menu belongs to
        const restaurantSection = menu.closest('.basecomponent');
        const restaurantName = restaurantSection ? restaurantSection.querySelector('h2.place a')?.textContent?.trim() : 'Unknown';

        if (!restaurantAllergenCounts.has(restaurantName)) {
            restaurantAllergenCounts.set(restaurantName, {
                gluten: 0, nuts: 0, dairy: 0, eggs: 0, soy: 0,
                fish: 0, shellfish: 0, sesame: 0, celery: 0,
                mustard: 0, sulphites: 0, totalMenus: 0, menusWithAllergens: 0
            });
        }

        const restaurantData = restaurantAllergenCounts.get(restaurantName);

        // Look for allergen sections within this specific menu item
        const allergenSpecs = menu.querySelectorAll('.cp-menu__spec');
        let menuHasAllergens = false;
        let allergenSpecCount = 0;

        allergenSpecs.forEach(spec => {
            // Check if this spec is actually about allergens (contains the word "Allergens")
            const subtitle = spec.querySelector('.cp-menu__subtitle');
            if (subtitle && subtitle.textContent.toLowerCase().includes('allergen')) {
                allergenSpecCount++;

                // Track which allergen types are present in this specific menu
                const menuAllergens = new Set();

                // Get the allergen paragraph text and analyze it directly
                const allergenParagraph = spec.querySelector('.cp-menu__paragraph');
                if (allergenParagraph) {
                    const allergenText = allergenParagraph.textContent.toLowerCase();

                    // Check each allergen pattern against the text
                    for (const [allergenType, pattern] of Object.entries(allergenPatterns)) {
                        pattern.lastIndex = 0;
                        if (pattern.test(allergenText)) {
                            menuAllergens.add(allergenType);
                            menuHasAllergens = true;
                        }
                    }
                }

                // Increment counter for each allergen type found in this menu (only once per menu)
                menuAllergens.forEach(allergenType => {
                    restaurantData[allergenType]++;
                });

                // if (menuAllergens.size > 0) {
                //     console.log(`Menu ${index + 1} (${restaurantName}): Found allergen types: ${Array.from(menuAllergens).join(', ')}`);
                // }
            }
        });                // Count this menu if it has allergen information (even if no allergens found)
        if (allergenSpecCount > 0) {
            totalMenusAnalyzed++;
            restaurantData.totalMenus++;
            if (menuHasAllergens) {
                totalMenusWithAllergens++;
                restaurantData.menusWithAllergens++;
            }
        }

        // console.log(`Menu ${index + 1}: ${allergenSpecCount} allergen specs, hasAllergens: ${menuHasAllergens}`);
    });

    // Add allergen type counters to each restaurant
    restaurantAllergenCounts.forEach((data, restaurantName) => {
        const restaurantSection = Array.from(document.querySelectorAll('.basecomponent')).find(section => {
            const nameElement = section.querySelector('h2.place a');
            return nameElement && nameElement.textContent.trim() === restaurantName;
        });

        if (restaurantSection) {
            // Remove existing allergen type counters
            const existingTypeCounters = restaurantSection.querySelector('.allergen-type-counters');
            if (existingTypeCounters) {
                existingTypeCounters.remove();
            }

            // Create container for allergen type counters
            const typeCountersContainer = document.createElement('div');
            typeCountersContainer.className = 'allergen-type-counters';

            // Add counters for each allergen type (including those with 0 occurrences)
            const allergenTypes = ['gluten', 'nuts', 'dairy', 'eggs', 'soy', 'fish', 'shellfish', 'sesame', 'celery', 'mustard', 'sulphites'];

            allergenTypes.forEach(type => {
                const typeCounter = document.createElement('span');

                // Base class
                typeCounter.className = 'allergen-type-counter';

                // Calculate prevalence percentage
                const prevalencePercent = data.totalMenus > 0 ? (data[type] / data.totalMenus) * 100 : 0;

                // Add appropriate class based on prevalence
                if (data[type] === 0) {
                    typeCounter.classList.add('zero-prevalence');
                    typeCounter.title = `No menu items contain ${type}`;
                } else if (data[type] === data.totalMenus && data.totalMenus > 0) {
                    typeCounter.classList.add('full-prevalence');
                    typeCounter.title = `${type} is in ALL menu items (${data[type]}/${data.totalMenus})`;
                } else if (prevalencePercent > 50) {
                    typeCounter.classList.add('high-prevalence');
                    typeCounter.title = `${data[type]} out of ${data.totalMenus} menu items contain ${type} (${Math.round(prevalencePercent)}%)`;
                } else {
                    typeCounter.title = `${data[type]} out of ${data.totalMenus} menu items contain ${type} (${Math.round(prevalencePercent)}%)`;
                }

                typeCounter.textContent = `${type.charAt(0).toUpperCase()}${type.slice(1)}: ${data[type]}/${data.totalMenus}`;
                typeCountersContainer.appendChild(typeCounter);
            });

            // Add the container inside the cp-wrapper place element
            const restaurantNameElement = restaurantSection.querySelector('h2.cp-wrapper.place');
            if (restaurantNameElement && typeCountersContainer.children.length > 0) {
                restaurantNameElement.appendChild(typeCountersContainer);
            }
        }
    });
}

// Function to wait for menu content to load and then highlight allergens
function waitForMenusAndHighlight() {
    let checkCount = 0;
    const maxChecks = 100; // Maximum number of checks (20 seconds)

    const checkForContent = () => {
        checkCount++;

        // Check if any of the gastro-app divs have substantial content
        const gastroApps = document.querySelectorAll('[id^="gastro-app_"]');
        let hasSubstantialContent = false;
        let totalContentLength = 0;

        gastroApps.forEach(app => {
            const content = app.innerHTML.trim();
            totalContentLength += content.length;
            // Check for actual menu content, not just loading placeholders
            if (content.length > 100 && (content.includes('menu') || content.includes('dish') || content.toLowerCase().includes('ingredient'))) {
                hasSubstantialContent = true;
            }
        });

        console.log(`Check ${checkCount}: Content length: ${totalContentLength}, Has substantial content: ${hasSubstantialContent}`);

        if (hasSubstantialContent && totalContentLength > 500) {
            console.log('Menu content detected, highlighting allergens...');
            // Wait longer for all content to fully load, then highlight
            setTimeout(() => {
                highlightAllergens();
                console.log('Initial allergen highlighting completed');
            }, 1000);

            // Set up periodic highlighting in case content updates
            setInterval(() => {
                highlightAllergens();
                console.log('Periodic allergen highlighting completed');
            }, 10000);
        } else if (checkCount < maxChecks) {
            setTimeout(checkForContent, 200);
        } else {
            console.log('Max checks reached, forcing allergen highlighting attempt...');
            highlightAllergens();
        }
    };

    setTimeout(checkForContent, 1000); // Start checking after 1 second
}

// Start the process
waitForMenusAndHighlight();
