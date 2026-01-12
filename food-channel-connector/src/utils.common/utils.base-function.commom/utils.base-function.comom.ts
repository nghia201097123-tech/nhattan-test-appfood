
export class UtilsBaseFunction {

    static createXSapRi(): string {
        const prefix = "1".repeat(24);
        const randomPart = Array.from({ length: 24 }, () =>
          Math.floor(Math.random() * 10).toString()
        ).join("");
        return prefix + randomPart;
    }

    static buildCurlPostApiShopeeFood(url: string, accessToken: string, channelBranchId: string | number, body: object | string) : string{
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${url}" \\`,
        `  --header 'user-agent: language=vi app_type=2' \\`,
        `  --header 'x-foody-access-token: ${accessToken}' \\`,
        `  --header 'x-foody-app-type: 1024' \\`,
        `  --header 'x-foody-entity-id: ${channelBranchId}' \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }
  
    static buildCurlGetApiShopeeFood(fullUrl: string, accessToken: string, channelBranchId: string | number) : string {
      return [
        `curl -X GET --location "${fullUrl}" \\`,
        `  --header 'user-agent: language=vi app_type=2' \\`,
        `  --header 'x-foody-access-token: ${accessToken}' \\`,
        `  --header 'x-foody-app-type: 1024' \\`,
        `  --header 'x-foody-entity-id: ${channelBranchId}' \\`,
        `  --header 'Content-Type: application/json'`
      ].join('\n');
    }

    static buildCurlPostBranchShopeeFood(fullUrl: string, accessToken: string, body: object | string) : string {
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${fullUrl}" \\`,
        `  --header 'x-merchant-token: ${accessToken}' \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }

    static buildCurlGetApiGrabFood(fullUrl: string, accessToken: string) : string {
      return [
        `curl -X GET --location "${fullUrl}" \\`,
        `  --header 'Authorization: ${accessToken}' \\`,
        `  --header 'Content-Type: application/json'`
      ].join('\n');
    }

    static buildCurlGetBranchDetailApiGrabFood(fullUrl: string, accessToken: string) : string {
      return [
        `curl -X GET --location "${fullUrl}" \\`,
        `  --header 'x-mts-ssid: ${accessToken}' \\`,
        `  --header 'x-user-type: user-profile' \\`,
        `  --header 'Content-Type: application/json'`
      ].join('\n');
    }

    static buildCurlPostSigninApiGrabFood(url: string, body: object | string) : string{
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${url}" \\`,
        `  --header 'user-agent: Grab Merchant/4.126.0 (ios 16.7.10; Build 102734851)' \\`,
        // `  --header 'Authorization: ${accessToken}' \\`,
        `  --header 'mex-country: VN' \\`,
        `  --header 'x-currency: VND' \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }

    static buildCurlPostUpdateDeviceApiGrabFood(url: string,accessToken: string, body: object | string) : string{
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${url}" \\`,
        `  --header 'x-mts-ssid: ${accessToken}' \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }

    static buildCurlPostApiGrabFood(url: string,accessToken: string, body: object | string) : string{
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${url}" \\`,
        `  --header 'Authorization: ${accessToken}' \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }

    static buildCurlPostApiBeFood(url: string, body: object | string) : string{
      const bodyString = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
      return [
        `curl -X POST --location "${url}" \\`,
        `  --header 'Content-Type: application/json' \\`,
        `  --data '${bodyString.replace(/'/g, "\\'")}'`
      ].join('\n');
    }

}