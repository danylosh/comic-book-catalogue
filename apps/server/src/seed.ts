import { Prisma } from "@comic-book-catalogue/db";

import { auth, db } from "./services";

const demoUser = {
	email: "owner@comicvault.test",
	password: "ComicVault123!",
	name: "Morgan Reed",
};

const categories = [
	"Superheroes",
	"Science Fiction",
	"Horror & Mystery",
	"Manga",
	"Crime & Noir",
	"Fantasy",
	"Indie & Underground",
	"Classics",
] as const;

type CategoryName = (typeof categories)[number];

type SeedBook = {
	title: string;
	author: string;
	publisher: string;
	publicationYear: number;
	condition:
		| "MINT"
		| "NEAR_MINT"
		| "VERY_FINE"
		| "FINE"
		| "VERY_GOOD"
		| "GOOD"
		| "FAIR"
		| "POOR";
	price: number;
	stock: number;
	category: CategoryName;
};

const books: SeedBook[] = [
	// Superheroes
	{
		title: "Watchmen",
		author: "Alan Moore",
		publisher: "DC Comics",
		publicationYear: 1987,
		condition: "VERY_FINE",
		price: 34.5,
		stock: 3,
		category: "Superheroes",
	},
	{
		title: "The Dark Knight Returns",
		author: "Frank Miller",
		publisher: "DC Comics",
		publicationYear: 1986,
		condition: "GOOD",
		price: 28,
		stock: 2,
		category: "Superheroes",
	},
	{
		title: "Saga of the Swamp Thing",
		author: "Alan Moore",
		publisher: "DC Comics",
		publicationYear: 1984,
		condition: "FINE",
		price: 22,
		stock: 1,
		category: "Superheroes",
	},
	{
		title: "X-Men: The Dark Phoenix Saga",
		author: "Chris Claremont",
		publisher: "Marvel",
		publicationYear: 1980,
		condition: "FAIR",
		price: 18.5,
		stock: 1,
		category: "Superheroes",
	},
	{
		title: "Spider-Man: Kraven's Last Hunt",
		author: "J.M. DeMatteis",
		publisher: "Marvel",
		publicationYear: 1987,
		condition: "VERY_GOOD",
		price: 24,
		stock: 2,
		category: "Superheroes",
	},
	// Science Fiction
	{
		title: "Dune: The Graphic Novel",
		author: "Frank Herbert",
		publisher: "Abrams",
		publicationYear: 2020,
		condition: "NEAR_MINT",
		price: 19.99,
		stock: 4,
		category: "Science Fiction",
	},
	{
		title: "The Incal",
		author: "Alejandro Jodorowsky",
		publisher: "Humanoids",
		publicationYear: 1981,
		condition: "VERY_FINE",
		price: 45,
		stock: 1,
		category: "Science Fiction",
	},
	{
		title: "Descender Vol. 1",
		author: "Jeff Lemire",
		publisher: "Image Comics",
		publicationYear: 2015,
		condition: "MINT",
		price: 14.99,
		stock: 5,
		category: "Science Fiction",
	},
	{
		title: "Paper Girls Vol. 1",
		author: "Brian K. Vaughan",
		publisher: "Image Comics",
		publicationYear: 2015,
		condition: "GOOD",
		price: 12.5,
		stock: 3,
		category: "Science Fiction",
	},
	// Horror & Mystery
	{
		title: "From Hell",
		author: "Alan Moore",
		publisher: "Knockabout Comics",
		publicationYear: 1989,
		condition: "FINE",
		price: 32,
		stock: 1,
		category: "Horror & Mystery",
	},
	{
		title: "Something Is Killing the Children Vol. 1",
		author: "James Tynion IV",
		publisher: "BOOM! Studios",
		publicationYear: 2019,
		condition: "NEAR_MINT",
		price: 16.99,
		stock: 3,
		category: "Horror & Mystery",
	},
	{
		title: "Locke & Key Vol. 1",
		author: "Joe Hill",
		publisher: "IDW Publishing",
		publicationYear: 2008,
		condition: "VERY_GOOD",
		price: 17.5,
		stock: 2,
		category: "Horror & Mystery",
	},
	// Manga
	{
		title: "Berserk Vol. 1",
		author: "Kentaro Miura",
		publisher: "Dark Horse Manga",
		publicationYear: 2003,
		condition: "GOOD",
		price: 14.99,
		stock: 2,
		category: "Manga",
	},
	{
		title: "Chainsaw Man Vol. 1",
		author: "Tatsuki Fujimoto",
		publisher: "VIZ Media",
		publicationYear: 2018,
		condition: "MINT",
		price: 11.99,
		stock: 6,
		category: "Manga",
	},
	{
		title: "Uzumaki",
		author: "Junji Ito",
		publisher: "VIZ Media",
		publicationYear: 2000,
		condition: "FINE",
		price: 19.99,
		stock: 2,
		category: "Manga",
	},
	// Crime & Noir
	{
		title: "Sin City: The Hard Goodbye",
		author: "Frank Miller",
		publisher: "Dark Horse Comics",
		publicationYear: 1991,
		condition: "VERY_GOOD",
		price: 22,
		stock: 1,
		category: "Crime & Noir",
	},
	{
		title: "Criminal Vol. 1: Coward",
		author: "Ed Brubaker",
		publisher: "Image Comics",
		publicationYear: 2006,
		condition: "FINE",
		price: 15.99,
		stock: 2,
		category: "Crime & Noir",
	},
	// Fantasy
	{
		title: "The Sandman Vol. 1: Preludes & Nocturnes",
		author: "Neil Gaiman",
		publisher: "DC Comics",
		publicationYear: 1988,
		condition: "NEAR_MINT",
		price: 21.99,
		stock: 3,
		category: "Fantasy",
	},
	{
		title: "Hellboy: Seed of Destruction",
		author: "Mike Mignola",
		publisher: "Dark Horse Comics",
		publicationYear: 1994,
		condition: "GOOD",
		price: 18,
		stock: 2,
		category: "Fantasy",
	},
	{
		title: "Fables Vol. 1: Legends in Exile",
		author: "Bill Willingham",
		publisher: "DC Comics",
		publicationYear: 2002,
		condition: "VERY_FINE",
		price: 13.5,
		stock: 2,
		category: "Fantasy",
	},
	// Indie & Underground
	{
		title: "Blankets",
		author: "Craig Thompson",
		publisher: "Top Shelf Productions",
		publicationYear: 2003,
		condition: "FINE",
		price: 24.99,
		stock: 1,
		category: "Indie & Underground",
	},
	{
		title: "Scott Pilgrim Vol. 1",
		author: "Bryan Lee O'Malley",
		publisher: "Oni Press",
		publicationYear: 2004,
		condition: "MINT",
		price: 12.99,
		stock: 4,
		category: "Indie & Underground",
	},
	// Classics
	{
		title: "The Complete Calvin and Hobbes",
		author: "Bill Watterson",
		publisher: "Andrews McMeel",
		publicationYear: 1993,
		condition: "MINT",
		price: 89.99,
		stock: 1,
		category: "Classics",
	},
	{
		title: "Persepolis",
		author: "Marjane Satrapi",
		publisher: "Pantheon Books",
		publicationYear: 2000,
		condition: "VERY_FINE",
		price: 17.99,
		stock: 2,
		category: "Classics",
	},
];

const customers = [
	{
		firstName: "Alice",
		lastName: "Johnson",
		email: "alice.johnson@example.com",
		phoneNumber: "+1 555 0101",
		membership: "PREMIUM" as const,
	},
	{
		firstName: "Marcus",
		lastName: "Lee",
		email: "marcus.lee@example.com",
		phoneNumber: "+1 555 0102",
		membership: "BASIC" as const,
	},
	{
		firstName: "Sofia",
		lastName: "Ramirez",
		email: "sofia.ramirez@example.com",
		phoneNumber: "+1 555 0103",
		membership: "PREMIUM" as const,
	},
	{
		firstName: "Ethan",
		lastName: "Brooks",
		email: "ethan.brooks@example.com",
		phoneNumber: "+1 555 0104",
		membership: "NONE" as const,
	},
	{
		firstName: "Priya",
		lastName: "Nair",
		email: "priya.nair@example.com",
		phoneNumber: "+1 555 0105",
		membership: "BASIC" as const,
	},
	{
		firstName: "Noah",
		lastName: "Williams",
		email: "noah.williams@example.com",
		phoneNumber: "+1 555 0106",
		membership: "NONE" as const,
	},
	{
		firstName: "Hana",
		lastName: "Tanaka",
		email: "hana.tanaka@example.com",
		phoneNumber: "+1 555 0107",
		membership: "PREMIUM" as const,
	},
	{
		firstName: "Lucas",
		lastName: "Meyer",
		email: "lucas.meyer@example.com",
		phoneNumber: "+1 555 0108",
		membership: "BASIC" as const,
	},
];

const orderSeeds = [
	{
		customerEmail: "alice.johnson@example.com",
		status: "COMPLETED" as const,
		daysAgo: 22,
		items: [
			{ title: "Watchmen", quantity: 1 },
			{ title: "The Sandman Vol. 1: Preludes & Nocturnes", quantity: 1 },
		],
	},
	{
		customerEmail: "marcus.lee@example.com",
		status: "COMPLETED" as const,
		daysAgo: 18,
		items: [
			{ title: "Chainsaw Man Vol. 1", quantity: 2 },
			{ title: "Scott Pilgrim Vol. 1", quantity: 1 },
		],
	},
	{
		customerEmail: "sofia.ramirez@example.com",
		status: "PROCESSING" as const,
		daysAgo: 7,
		items: [
			{ title: "From Hell", quantity: 1 },
			{ title: "Uzumaki", quantity: 1 },
		],
	},
	{
		customerEmail: "ethan.brooks@example.com",
		status: "NEW" as const,
		daysAgo: 2,
		items: [{ title: "Dune: The Graphic Novel", quantity: 1 }],
	},
	{
		customerEmail: "priya.nair@example.com",
		status: "PROCESSING" as const,
		daysAgo: 4,
		items: [
			{ title: "Saga of the Swamp Thing", quantity: 1 },
			{ title: "Hellboy: Seed of Destruction", quantity: 1 },
		],
	},
	{
		customerEmail: "hana.tanaka@example.com",
		status: "COMPLETED" as const,
		daysAgo: 30,
		items: [
			{ title: "Descender Vol. 1", quantity: 2 },
			{ title: "Paper Girls Vol. 1", quantity: 1 },
		],
	},
	{
		customerEmail: "noah.williams@example.com",
		status: "CANCELLED" as const,
		daysAgo: 12,
		items: [{ title: "Berserk Vol. 1", quantity: 1 }],
	},
	{
		customerEmail: "alice.johnson@example.com",
		status: "NEW" as const,
		daysAgo: 1,
		items: [{ title: "The Dark Knight Returns", quantity: 1 }],
	},
];

const seed = async () => {
	console.log("Seeding comic book catalogue...");

	let owner = await db.user.findUnique({
		where: { email: demoUser.email },
	});

	if (!owner) {
		try {
			await auth.api.signUpEmail({
				body: demoUser,
			});

			owner = await db.user.findUnique({
				where: { email: demoUser.email },
			});
			console.log(`Created demo account: ${demoUser.email}`);
		} catch (error) {
			console.warn("Could not create the demo account automatically.", error);
		}
	}

	const categoryIds = new Map<string, string>();

	for (const name of categories) {
		const category = await db.category.upsert({
			where: { name },
			update: {},
			create: { name },
		});
		categoryIds.set(name, category.id);
	}

	const existingBooks = await db.book.count();

	if (existingBooks === 0) {
		await db.book.createMany({
			data: books.map((book) => ({
				title: book.title,
				author: book.author,
				publisher: book.publisher,
				publicationYear: book.publicationYear,
				condition: book.condition,
				price: new Prisma.Decimal(book.price),
				stock: book.stock,
				categoryId: categoryIds.get(book.category) as string,
			})),
		});
		console.log(`Added ${books.length} comic books.`);
	} else {
		console.log(`Skipped books: ${existingBooks} already in the catalogue.`);
	}

	const customerIds = new Map<string, string>();

	for (const customer of customers) {
		const record = await db.customer.upsert({
			where: { email: customer.email },
			update: {},
			create: customer,
		});
		customerIds.set(customer.email, record.id);
	}

	console.log(`Ensured ${customers.length} customers exist.`);

	const existingOrders = await db.order.count();

	if (existingOrders === 0) {
		const allBooks = await db.book.findMany({
			select: { id: true, title: true, price: true },
		});
		const booksByTitle = new Map(allBooks.map((book) => [book.title, book]));

		for (const orderSeed of orderSeeds) {
			const customerId = customerIds.get(orderSeed.customerEmail);
			if (!customerId) {
				continue;
			}

			const items = orderSeed.items
				.map((item) => {
					const book = booksByTitle.get(item.title);
					if (!book) {
						return null;
					}

					return {
						bookId: book.id,
						quantity: item.quantity,
						unitPrice: book.price,
					};
				})
				.filter((item): item is NonNullable<typeof item> => item !== null);

			if (items.length === 0) {
				continue;
			}

			const total = items.reduce(
				(sum, item) => sum.plus(item.unitPrice.mul(item.quantity)),
				new Prisma.Decimal(0),
			);
			const orderDate = new Date(
				Date.now() - orderSeed.daysAgo * 24 * 60 * 60 * 1000,
			);

			await db.order.create({
				data: {
					customerId,
					status: orderSeed.status,
					orderDate,
					totalPrice: total,
					...(owner ? { createdById: owner.id } : {}),
					items: {
						create: items,
					},
				},
			});
		}

		console.log(`Added ${orderSeeds.length} orders.`);
	} else {
		console.log(`Skipped orders: ${existingOrders} already exist.`);
	}

	console.log("");
	console.log("Seed complete. Sign in with:");
	console.log(`  Email:    ${demoUser.email}`);
	console.log(`  Password: ${demoUser.password}`);
};

seed()
	.catch((error) => {
		console.error("Seed failed.", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await db.$disconnect();
	});
