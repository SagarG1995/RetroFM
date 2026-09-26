
import { ToastAndroid, Alert, Platform } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { navigate } from './components/Navigation/RootNaivgation';
import { firebase } from '@react-native-firebase/analytics';
import { store } from './store';
import DeviceInfo from 'react-native-device-info';

// const BASE_URL = 'https://www.retrofm.in/v1/';
// const BASE_URL = 'https://www.retrofm.in/';
const BASE_URL = 'https://app.retrofm.in/';

const api = async (url, method, header = null, body = null, formdata) => {
  const tokenVal = await AsyncStorage.getItem('@token_value');
  let state = store.getState();
  let data = body;

  if (!formdata) {
    try {
      //console.log('api===>', body);

      url = BASE_URL + url;
      //console.log('send url -', url);
      const response = await axios({
        method: method,
        url: url,
        data: data,
        headers: {
          'authtoken': '!RetroFM@2023!=&audio$',
          'accesstoken': tokenVal,
        }
      });
      // console.log('utils==>', response.data);
      if (response?.data?.access_token_expired === true) {
        navigate('LogoutScreen');
        return null
      }
      return response;
    } catch (error) {
      // console.log('error - utils', error);
      // console.log('request', error.request);
      // //console.log(error.response.data);
      // //console.log('data', error.response.data.return);
      //console.log('data', error.response.data);
      //console.log('data-status', error.response.status);
      if (error.response.data.return == true && error.response.data.status == false) {

        // dispatch(logout());
        navigate('LogoutScreen');
      }

      if (error.response.data.return) {
        // await AsyncStorage.removeItem('@token_value');
        return error.response;
        // dispatch(logout());
        // navigation.navigate('logout');

      }
    }
  }
}

const apiFormdata = async (
  url,
  method,
  header = null,
  body = null,
  formdata,
) => {
  const tokenVal = await AsyncStorage.getItem('@token_value');
  // console.log('tokenVal', tokenVal);
  try {
    // if (header)

    const state = store.getState();
    const data = body;
    // console.log(' body --->', body);
    // instance.defaults.headers['Authorization'] =  'Bearer '+state.userauth.token;
    // if(formdata == true)
    // instance.defaults.headers['Content-Type'] =  'multipart/form-data ';
    //console.log('data--->', data);
    //console.log('dataUtill--->', state.userauth.token);

    // axios.defaults.headers.common['Authorization'] =  state.userauth.token

    // console.log(BASE_URL + url + '/');
    const response = await axios({
      method: method,
      url: BASE_URL + url + '/',
      data: body,
      headers: {
        'Content-Type': 'multipart/form-data',
        'authtoken': '!RetroFM@2023!=&audio$',
        'accesstoken': tokenVal,
      },
    });
    // console.log('response response ====> ', response.data);
    if (response?.data?.access_token_expired === true) {
      navigate('LogoutScreen');
      // return null
    }
    return response;

    // //console.log('new', response.status);
    // //console.log(error.response.data);
    // //console.log(error.response.status);
    // //console.log(error.response.headers);
  } catch (error) {
    // console.log('error', JSON.stringify(error));
    //console.log('request', error.request);
    //console.log('request', error.request);

    //console.log('data', error.response.data.return);
    //console.log('data', error.response.data);
    // ToastAndroid.show(error.response.data.message, ToastAndroid.SHORT);
    if (Platform.OS === 'ios') {
      Alert.alert(error?.response?.data?.message ?? "Something went wrong");
    } else {
      ToastAndroid.show(error?.response?.data?.message ?? "Something went wrong", ToastAndroid.SHORT);
    }
    return error
  }
};

const userlogin = async body => {
  const response = await apiFormdata('login', 'post', null, body, true);
  return response;
};

const checkUserRegistered = async body => {
  const response = await apiFormdata('check-user-already-registered', 'post', null, body, true);
  return response;
};

const sendcustomOtp = async body => {
  const response = await apiFormdata('generate-custom-otp', 'post', null, body, true);
  return response;
};

const getLanguage = async body => {
  const response = await api('get-language', 'get', null, body, false);
  return response;
};

const setLanguage = async body => {
  const response = await apiFormdata('update-user-language', 'post', null, body, true);
  return response;
};

const usereSignup = async body => {
  const response = await apiFormdata('signup', 'post', null, body, true);
  return response;
};

const homeApi = async body => {
  const response = await apiFormdata('home', 'post', null, body, true);
  return response;
};

const updateLastAppuseDataApi = async body => {
  const param = {
    ...body,
    device_type: Platform.OS,
    device_version: DeviceInfo.getVersion(),
    model: DeviceInfo.getBrand() + "-" + DeviceInfo.getModel() + "-" + DeviceInfo.getSystemVersion(),
  }
  const response = await apiFormdata('store-app-last-used-details', 'post', null, param, true);
  return response;
};

const getBanners = async body => {
  const response = await apiFormdata('get-banners', 'post', null, body, true);
  return response;
};

const getSaturdayNightStories = async body => {
  const response = await apiFormdata('get-saturday-nights', 'post', null, body, true);
  return response;
};

const getReferralData = async body => {
  const response = await apiFormdata('get-referral-details', 'post', null, body, true);
  return response;
};

const submitWithdrawl = async body => {
  const response = await apiFormdata('submit-withdraw-request', 'post', null, body, true);
  return response;
};

const getSubscriptionStatus = async body => {
  const response = await apiFormdata('check-subscription-status', 'post', null, body, true);
  return response;
};

const getHomeData = async body => {
  const response = await apiFormdata('get-home-data', 'post', null, body, true);
  return response;
};

const getPlanEligibility = async body => {
  const response = await apiFormdata('get-google-play-subscription-eligibility', 'post', null, body, true);
  return response;
};

const getPlanData = async body => {
  const response = await apiFormdata('get-subscriptions', 'post', null, body, true);
  return response;
};

const getPaymentDetailsData = async body => {
  const response = await apiFormdata('get-payment-details', 'post', null, body, true);
  return response;
};

const updatePaymentStatusData = async body => {
  const response = await apiFormdata('update-payment-response', 'post', null, body, true);
  return response;
};

const sendVerificationEmail = async body => {
  const response = await apiFormdata('send-verification-email', 'post', null, body, true);
  return response;
};

const getSeriesDetails = async body => {
  const response = await apiFormdata('get-series-details', 'post', null, body, true);
  return response;
};

const getSettingsData = async body => {
  const response = await api('get-settings-data', 'get', null, body, false);
  return response;
};

const getFavouriteSeries = async body => {
  const response = await api('get-user-favourite-series', 'get', null, body, false);
  return response;
};

const updateProfile = async body => {
  const header = {
    'Content-Type': 'multipart/form-data',
  }
  // console.log(JSON.stringify(body));
  const response = await apiFormdata('update-profile', 'post', null, body, true);
  return response;
};

const fetchLikeDislikeSeries = async body => {
  const response = await apiFormdata('like-dislike-series', 'post', null, body, true);
  return response;
};

const fetchSearchSeries = async body => {
  const response = await apiFormdata('search-series', 'post', null, body, true);
  return response;
};

const updatePlayCountApi = async body => {
  const response = await apiFormdata('update-play-count', 'post', null, body, true);
  return response;
};

const getCountry = async body => {
  const response = await api('get-country', 'get', null, body, false);
  return response;
};

const getAuthorData = async body => {
  const response = await apiFormdata('get-author-data', 'post', null, body, true);
  return response;
};

const getAuthors = async body => {
  const response = await apiFormdata('get-authors', 'post', null, body, true);
  return response;
};

const getAllCategoriesData = async body => {
  const response = await apiFormdata('get-all-category', 'post', null, body, true);
  return response;
};

const fetchComment = async body => {
  const response = await apiFormdata('fetch-comment', 'post', null, body, true);
  return response;
};

const likeComment = async body => {
  const response = await apiFormdata('like-comment', 'post', null, body, true);
  return response;
};

const dislikeComment = async body => {
  const response = await apiFormdata('dislike-comment', 'post', null, body, true);
  return response;
};

const makeCommentInEpisode = async body => {
  const response = await apiFormdata('make-comment-in-episode', 'post', null, body, true);
  return response;
};

const addShowLog = async body => {
  const response = await apiFormdata('ad-show-log-insert', 'post', null, body, true);
  return response;
};


export const defaultAppAnalytics = firebase.analytics();







export {
  addShowLog,
  checkUserRegistered,
  userlogin,
  getSaturdayNightStories,
  usereSignup,
  homeApi,
  getBanners,
  getLanguage,
  getHomeData,
  updateLastAppuseDataApi,
  sendVerificationEmail,
  setLanguage,
  getSeriesDetails,
  getSettingsData,
  getFavouriteSeries,
  sendcustomOtp,
  updateProfile,
  fetchLikeDislikeSeries,
  fetchSearchSeries,
  getPaymentDetailsData,
  updatePlayCountApi,
  getCountry,
  submitWithdrawl,
  getAuthorData,
  fetchComment,
  getReferralData,
  getAllCategoriesData,
  updatePaymentStatusData,
  getPlanEligibility,
  getSubscriptionStatus,
  likeComment,
  dislikeComment,
  makeCommentInEpisode,
  getPlanData,
  getAuthors
};
