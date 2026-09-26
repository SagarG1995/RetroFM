import { View, StyleSheet, Image, Dimensions, ScrollView, Text, TouchableOpacity } from 'react-native'
import React, { FC, useEffect, useState } from 'react'

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const Category:FC<{
  onBackPress?: () => void;
  categoryDetails?: any;
  categoryFirstName?: string;
  subCategoryArray?: (item :any, name:string) => void;
  }> = ({categoryDetails, subCategoryArray}) => {
    const [activeCategory, setActiveCategory] = useState<string>('');

    useEffect(()=>{
      if(categoryDetails){
      setActiveCategory(categoryDetails ? categoryDetails[0]?.name : '');
      }
    },[categoryDetails]);

    const onHandleCategory = (name:string , id:number, item:any) =>{
      setActiveCategory(name);
      subCategoryArray?.(item, name);
    }
    return (
        <ScrollView style={{ paddingBottom: 5, }} horizontal={true} showsHorizontalScrollIndicator={false}>
         <View style={{ flexDirection:'row', paddingHorizontal:17,  }}>
         {categoryDetails.map((item:any, index:number)=>{
            return (
           <TouchableOpacity onPress={() => onHandleCategory(item.name, item.id, item.sub_category)}  key={index} style={{borderWidth: activeCategory === item.name ? 0 : 1, borderColor:'#3C3C3C', marginRight: 5, backgroundColor:activeCategory === item.name ? '#FF0000' : '#191919', paddingHorizontal:13, paddingVertical:6, borderRadius:30 }}>
             <Text style={{ color: activeCategory === item.name ? '#fff' : '#A8A8A8' }}>{item.name}</Text>
           </TouchableOpacity>
            )}
          )}

         </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    wrapper: {
        height:295,
      },
      slide: {
        justifyContent: 'center',
        alignItems: 'center',
      },
      wrapperImage: {
        width: screenWidth,
        height: 295,
        resizeMode: 'cover',
      },

});

export default React.memo(Category);