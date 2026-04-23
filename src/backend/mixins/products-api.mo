import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import ProductTypes "../types/products";
import CoinTypes "../types/coins";
import Common "../types/common";
import ProductsLib "../lib/products";
import UsersLib "../lib/users";
import EventsLib "../lib/events";
import CoinsLib "../lib/coins";

mixin (
  products : ProductsLib.ProductMap,
  users : UsersLib.UserMap,
  events : EventsLib.EventMap,
  coinTxs : CoinsLib.CoinTxMap,
) {
  var _productCounter : Nat = 0;
  var _seeded : Bool = false;

  public shared ({ caller }) func addProduct(
    title : Text,
    description : Text,
    price : Float,
    category : ProductTypes.ProductCategory,
    imageUrl : Text,
    condition : Text,
  ) : async ProductTypes.Product {
    let callerUser = switch (users.get(caller)) {
      case null Runtime.trap("User not registered");
      case (?u) u;
    };
    if (not callerUser.verified) {
      Runtime.trap("Only verified users can add products");
    };
    _productCounter += 1;
    let id = "p-" # caller.toText() # "-" # debug_show(_productCounter);
    ProductsLib.addProduct(products, id, title, description, price, category, caller, imageUrl, condition, Time.now());
  };

  public query func getProduct(id : Common.ItemId) : async ?ProductTypes.Product {
    ProductsLib.getProduct(products, id);
  };

  public query func getAllProducts() : async [ProductTypes.Product] {
    ProductsLib.getAllProducts(products);
  };

  public query func getProductsByCategory(category : ProductTypes.ProductCategory) : async [ProductTypes.Product] {
    ProductsLib.getProductsByCategory(products, category);
  };

  public shared ({ caller }) func updateProduct(
    id : Common.ItemId,
    title : Text,
    description : Text,
    price : Float,
    available : Bool,
  ) : async ?ProductTypes.Product {
    ProductsLib.updateProduct(products, id, caller, title, description, price, available);
  };

  public shared ({ caller }) func deleteProduct(id : Common.ItemId) : async Bool {
    ProductsLib.deleteProduct(products, id, caller);
  };

  public query func searchProducts(queryText : Text, category : ?ProductTypes.ProductCategory) : async [ProductTypes.Product] {
    ProductsLib.searchProducts(products, queryText, category);
  };

  public shared (_) func seedSampleData() : async () {
    if (_seeded) return;
    _seeded := true;

    let now = Time.now();

    // Seed 5 users
    ignore UsersLib.registerUser(users, Principal.fromText("aaaaa-aa"), "Alice Student", #student);
    ignore UsersLib.verifyUser(users, Principal.fromText("aaaaa-aa"));
    ignore UsersLib.registerUser(users, Principal.fromText("2vxsx-fae"), "Bob Society", #society);
    ignore UsersLib.verifyUser(users, Principal.fromText("2vxsx-fae"));
    ignore UsersLib.registerUser(users, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"), "Carol Seller", #seller);
    ignore UsersLib.verifyUser(users, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"));
    ignore UsersLib.registerUser(users, Principal.fromText("renrk-eyaaa-aaaaa-aaada-cai"), "Dave Student", #student);
    ignore UsersLib.registerUser(users, Principal.fromText("qoctq-giaaa-aaaaa-aaaea-cai"), "Eve Seller", #seller);
    ignore UsersLib.verifyUser(users, Principal.fromText("qoctq-giaaa-aaaaa-aaaea-cai"));

    // Seed 5 events
    ignore EventsLib.createEvent(events, "evt-1", "Tech Fest 2026", "Annual technology festival with hackathons and workshops", "2026-05-10", "10:00", "Main Auditorium", Principal.fromText("2vxsx-fae"), 200, #academic, now);
    ignore EventsLib.createEvent(events, "evt-2", "Cultural Night", "Celebrate campus diversity with food, music, and dance", "2026-05-15", "18:00", "Open Air Theatre", Principal.fromText("2vxsx-fae"), 500, #social, now);
    ignore EventsLib.createEvent(events, "evt-3", "Sports Day", "Inter-department sports tournament", "2026-05-20", "08:00", "Sports Ground", Principal.fromText("2vxsx-fae"), 300, #sports, now);
    ignore EventsLib.createEvent(events, "evt-4", "Career Fair", "Meet top recruiters and industry leaders", "2026-06-01", "09:00", "Convention Center", Principal.fromText("2vxsx-fae"), 400, #academic, now);
    ignore EventsLib.createEvent(events, "evt-5", "Campus Cleanup Drive", "Join us for a greener campus", "2026-06-05", "07:00", "Campus Grounds", Principal.fromText("2vxsx-fae"), 100, #social, now);

    // Seed 8 products across all categories
    ignore ProductsLib.addProduct(products, "prod-1", "Data Structures Textbook", "Cormen 3rd Edition, good condition", 350.0, #books, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"), "", "good", now);
    ignore ProductsLib.addProduct(products, "prod-2", "Python Programming Guide", "Learn Python fast, lightly used", 200.0, #books, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"), "", "good", now);
    ignore ProductsLib.addProduct(products, "prod-3", "Chicken Biryani", "Freshly prepared, serves 1", 80.0, #food, Principal.fromText("qoctq-giaaa-aaaaa-aaaea-cai"), "", "fresh", now);
    ignore ProductsLib.addProduct(products, "prod-4", "Veggie Wrap", "Healthy wrap with fresh veggies", 60.0, #food, Principal.fromText("qoctq-giaaa-aaaaa-aaaea-cai"), "", "fresh", now);
    ignore ProductsLib.addProduct(products, "prod-5", "Resume Review Service", "Expert feedback in 24 hours", 150.0, #services, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"), "", "service", now);
    ignore ProductsLib.addProduct(products, "prod-6", "Calculus Textbook", "Stewart Calculus 8th Edition", 400.0, #books, Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"), "", "good", now);
    ignore ProductsLib.addProduct(products, "prod-7", "Blue Backpack", "Lost near library, blue Nike bag", 0.0, #lostFound, Principal.fromText("aaaaa-aa"), "", "lost", now);
    ignore ProductsLib.addProduct(products, "prod-8", "Scientific Calculator", "Casio FX-991ES, barely used", 500.0, #general, Principal.fromText("qoctq-giaaa-aaaaa-aaaea-cai"), "", "like new", now);

    // Seed some coins for demo users
    let tx1 : CoinTypes.CoinTx = { id = "seed-tx-1"; userId = Principal.fromText("aaaaa-aa"); action = #login; amount = 20; timestamp = now; refId = "" };
    let tx2 : CoinTypes.CoinTx = { id = "seed-tx-2"; userId = Principal.fromText("2vxsx-fae"); action = #login; amount = 50; timestamp = now; refId = "" };
    let tx3 : CoinTypes.CoinTx = { id = "seed-tx-3"; userId = Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai"); action = #sale; amount = 30; timestamp = now; refId = "" };
    ignore CoinsLib.addCoinTx(coinTxs, users, tx1);
    ignore CoinsLib.addCoinTx(coinTxs, users, tx2);
    ignore CoinsLib.addCoinTx(coinTxs, users, tx3);
  };
};
