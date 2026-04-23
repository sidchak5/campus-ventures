import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/products";
import Common "../types/common";

module {
  public type ProductMap = Map.Map<Common.ItemId, Types.Product>;

  public func addProduct(
    products : ProductMap,
    id : Common.ItemId,
    title : Text,
    description : Text,
    price : Float,
    category : Types.ProductCategory,
    sellerId : Common.UserId,
    imageUrl : Text,
    condition : Text,
    createdAt : Common.Timestamp,
  ) : Types.Product {
    let product : Types.Product = {
      id;
      title;
      description;
      price;
      category;
      sellerId;
      imageUrl;
      condition;
      available = true;
      createdAt;
    };
    products.add(id, product);
    product;
  };

  public func getProduct(products : ProductMap, id : Common.ItemId) : ?Types.Product {
    products.get(id);
  };

  public func getAllProducts(products : ProductMap) : [Types.Product] {
    products.values().toArray();
  };

  public func getProductsByCategory(
    products : ProductMap,
    category : Types.ProductCategory,
  ) : [Types.Product] {
    let all = products.values().toArray();
    all.filter(func(p) = p.category == category);
  };

  public func updateProduct(
    products : ProductMap,
    id : Common.ItemId,
    sellerId : Common.UserId,
    title : Text,
    description : Text,
    price : Float,
    available : Bool,
  ) : ?Types.Product {
    switch (products.get(id)) {
      case null null;
      case (?product) {
        if (not Principal.equal(product.sellerId, sellerId)) {
          Runtime.trap("Not your product");
        };
        let updated = { product with title; description; price; available };
        products.add(id, updated);
        ?updated;
      };
    };
  };

  public func deleteProduct(
    products : ProductMap,
    id : Common.ItemId,
    sellerId : Common.UserId,
  ) : Bool {
    switch (products.get(id)) {
      case null false;
      case (?product) {
        if (not Principal.equal(product.sellerId, sellerId)) {
          Runtime.trap("Not your product");
        };
        products.remove(id);
        true;
      };
    };
  };

  public func searchProducts(
    products : ProductMap,
    queryText : Text,
    category : ?Types.ProductCategory,
  ) : [Types.Product] {
    let lower = queryText.toLower();
    let all = products.values().toArray();
    all.filter(func(p) {
      let matchesCat = switch (category) {
        case null true;
        case (?cat) p.category == cat;
      };
      let matchesText = p.title.toLower().contains(#text lower) or
        p.description.toLower().contains(#text lower);
      matchesCat and matchesText;
    });
  };
};
