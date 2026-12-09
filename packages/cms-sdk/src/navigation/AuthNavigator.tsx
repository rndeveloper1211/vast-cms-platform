import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {AuthRoutes} from './routes';
import {WelcomeScreen} from '../features/auth/WelcomeScreen';
import {LoginScreen} from '../features/auth/LoginScreen';
import {RequestAccessScreen} from '../features/auth/RequestAccessScreen';
import {RequestSubmittedScreen} from '../features/auth/RequestSubmittedScreen';

const Auth = createNativeStackNavigator<AuthRoutes>();

export function AuthNavigator({brand}: {brand: string}) {
  return (
    <Auth.Navigator screenOptions={{headerShown: false , 
    
    animation:'ios_from_right' }} >
      <Auth.Screen name="Welcome">{props => <WelcomeScreen {...props} brand={brand} />}</Auth.Screen>
      <Auth.Screen name="SignIn">{props => <LoginScreen {...props} brand={brand} />}</Auth.Screen>
      <Auth.Screen name="RequestAccess">{props => <RequestAccessScreen {...props} brand={brand} />}</Auth.Screen>
      <Auth.Screen name="RequestSubmitted">{props => <RequestSubmittedScreen {...props} brand={brand} />}</Auth.Screen>
    </Auth.Navigator>
  );
}
