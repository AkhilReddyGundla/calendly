import {google} from "googleapis";
import { GOOGLE_CALENDER_CLIENT_ID, GOOGLE_CALENDER_CLIENT_REDIRECT_URI, GOOGLE_CALENDER_CLIENT_SCERET } from "../config/env";

const scopes = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events',
]

export const isProjectConfigured = () : boolean =>{
    return Boolean(GOOGLE_CALENDER_CLIENT_ID && GOOGLE_CALENDER_CLIENT_REDIRECT_URI && GOOGLE_CALENDER_CLIENT_SCERET);
}

export const getGoogleOauthClient = ()=>{

    if(!isProjectConfigured){
        throw new Error('Your application is not configured with Google cloud');
    }
    
    const googleAuthClient = new google.auth.OAuth2(
        GOOGLE_CALENDER_CLIENT_ID,
        GOOGLE_CALENDER_CLIENT_SCERET,
        GOOGLE_CALENDER_CLIENT_REDIRECT_URI,
    );

    return googleAuthClient;

}

export const getSetupAuthURL = ()=>{
    const client = getGoogleOauthClient();

    const url = client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: scopes,
        state: 'setup',
    });

    return url;
}

export const exchangeSetUpCode = async(code : string)=>{ 
    const client = getGoogleOauthClient();

    const {tokens} = await client.getToken(code);

    if(!tokens.refresh_token){
        throw new Error('No refresh token is returned');
    }

    client.setCredentials(tokens);

    const OAuth2 = google.oauth2({ // to get user info
        version: 'v2',
        auth: client,
    });

    const {data} = await OAuth2.userinfo.get();

    const userDetails = {
        refreshToken: tokens.refresh_token,
        email: data.email || 'info@calendly.com', 
    }

    return userDetails;
}



