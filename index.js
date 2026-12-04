if (process.env.CTRADER_ACCESS_TOKEN) {
  setTimeout(async () => {
    try {
      await connection.sendCommand("ProtoOAGetAccountListByAccessTokenReq", {
        accessToken: process.env.CTRADER_ACCESS_TOKEN,
      });
      console.log("Account list request sent.");
    } catch (err) {
      console.log("Failed to request accounts:", err.message);
    }
  }, 2000);
}