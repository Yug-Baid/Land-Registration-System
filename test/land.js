const Land = artifacts.require("Land");

contract("Land", accounts => {
  let landInstance;
  const inspector = accounts[0];
  const seller = accounts[1];
  const buyer = accounts[2];
  const landPrice = web3.utils.toWei("1", "ether"); // 1 ETH

  before(async () => {
    landInstance = await Land.deployed();
  });

  it("...should deploy with the correct land inspector.", async () => {
    const landInspector = await landInstance.Land_Inspector();
    assert.equal(landInspector, inspector, "The land inspector is not the deployer.");
  });

  it("...should allow a seller to register.", async () => {
    await landInstance.registerSeller(
      "Test Seller", 40, "123412341234", "PAN123", "Old Lands", "doc_hash_1", 
      { from: seller }
    );
    const sellerDetails = await landInstance.SellerMapping(seller);
    assert.equal(sellerDetails.name, "Test Seller", "Seller was not registered.");
    const isSeller = await landInstance.isSeller(seller);
    assert.isTrue(isSeller, "isSeller flag not set.");
  });

  it("...should allow a buyer to register.", async () => {
    await landInstance.registerBuyer(
      "Test Buyer", 35, "Test City", "432143214321", "PAN321", "doc_hash_2", "buyer@test.com", 
      { from: buyer }
    );
    const buyerDetails = await landInstance.BuyerMapping(buyer);
    assert.equal(buyerDetails.name, "Test Buyer", "Buyer was not registered.");
    const isBuyer = await landInstance.isBuyer(buyer);
    assert.isTrue(isBuyer, "isBuyer flag not set.");
  });

  it("...should allow the inspector to verify a seller and buyer.", async () => {
    await landInstance.verifySeller(seller, { from: inspector });
    const isSellerVerified = await landInstance.isVerified(seller);
    assert.isTrue(isSellerVerified, "Seller was not verified.");

    await landInstance.verifyBuyer(buyer, { from: inspector });
    const isBuyerVerified = await landInstance.isVerified(buyer);
    assert.isTrue(isBuyerVerified, "Buyer was not verified.");
  });

  it("...should allow a verified seller to add land.", async () => {
    await landInstance.addLand(
      1000, "Test City", "Test State", landPrice, 
      123, 456, "img_hash", "land_doc_hash",
      { from: seller }
    );
    const land = await landInstance.lands(1);
    assert.equal(land.city, "Test City", "Land was not added.");
    const owner = await landInstance.LandOwner(1);
    assert.equal(owner, seller, "Land owner is not the seller.");
  });

  it("...should allow the inspector to verify the land.", async () => {
    await landInstance.verifyLand(1, { from: inspector });
    const isLandVerified = await landInstance.isLandVerified(1);
    assert.isTrue(isLandVerified, "Land was not verified.");
  });

  it("...should allow a verified buyer to request land.", async () => {
    await landInstance.requestLand(seller, 1, { from: buyer });
    const request = await landInstance.getRequestDetails(1);
    // [sellerId, buyerId, landId, requestStatus]
    assert.equal(request[0], seller, "Seller ID mismatch in request.");
    assert.equal(request[1], buyer, "Buyer ID mismatch in request.");
  });

  it("...should allow the seller to approve the request.", async () => {
    await landInstance.approveRequest(1, { from: seller });
    const isApproved = await landInstance.isApproved(1);
    assert.isTrue(isApproved, "Request was not approved.");
  });

  it("...should allow the buyer to make a payment.", async () => {
    await landInstance.payment(seller, 1, { from: buyer, value: landPrice });
    const isPaid = await landInstance.isPaid(1);
    assert.isTrue(isPaid, "Payment was not recorded.");
  });

  it("...should allow the inspector to transfer ownership.", async () => {
    await landInstance.LandOwnershipTransfer(1, buyer, { from: inspector });
    const newOwner = await landInstance.LandOwner(1);
    assert.equal(newOwner, buyer, "Land ownership was not transferred to the buyer.");
  });
});