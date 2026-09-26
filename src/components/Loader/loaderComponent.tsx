import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';

const LoaderComponent: React.FC = () => {


  return (
    <View style={{ position: 'absolute', zIndex: 999, height: '100%', width: '100%', backgroundColor: 'black', opacity: 0.8 }}>
      <View style={{ top: '50%' }}>
        <ActivityIndicator size="large" color="#FF0000" />
      </View>
    </View>
  );
};

export default LoaderComponent;
