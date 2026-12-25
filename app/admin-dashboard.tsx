import { nobinAlert } from '../src/dialogs';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { clearSession } from '../src/session';
import { effectiveAudience, paletteFor } from '../src/prefs';
import { usePrefs } from '../src/usePrefs';
import { InternalHeader, NText } from '../src/ui';

const modules=[
 ['users','کاربران','people-outline','users'],

 ['staff','پرسنل','person-circle-outline','staff'],
 ['services','خدمات','cut-outline','services'],
 ['bookings','رزروها','calendar-outline','bookings'],
 ['reviews','نظرات','star-outline','reviews'],
 ['campaigns','کمپین‌ها','megaphone-outline','campaigns'],
 ['notifications','اعلان‌ها','notifications-outline','notifications'],
 ['business_badges','نشان‌ها','ribbon-outline','business_badges'],
 ['branches','شعب','git-branch-outline','branches'],
 ['service_categories','دسته خدمات','grid-outline','service_categories'],
 ['resources','منابع/اتاق/صندلی','cube-outline','resources'],
 ['inventory_items','موجودی اقلام','layers-outline','inventory_items'],
 ['inventory_movements','گردش موجودی','swap-horizontal-outline','inventory_movements'],
 ['payments','پرداخت‌ها','card-outline','payments'],
 ['settlements','تسویه‌ها','cash-outline','settlements'],
 ['membership_plans','پلن‌ها','pricetags-outline','membership_plans'],
 ['business_subscriptions','اشتراک کسب‌وکار','receipt-outline','business_subscriptions'],
 ['events_workshops','رویداد/کارگاه','school-outline','events_workshops'],
 ['business_media','رسانه کسب‌وکار','images-outline','business_media'],
 ['ledger_entries','دفتر مالی','book-outline','ledger_entries'],
 ['business_members','اعضای کسب‌وکار','people-circle-outline','business_members'],
] as const;

export default function AdminDashboard(){
 const[prefs]=usePrefs();const t=paletteFor(effectiveAudience(prefs),prefs.appearance);const s=useMemo(()=>styles(t),[prefs]);
 const[stats,setStats]=useState<any>({});const[diag,setDiag]=useState<any>({});const[busy,setBusy]=useState(false);
 const load=async()=>{setBusy(true);try{const[a,d]=await Promise.all([api('/v1/app-admin/stats'),api('/v1/app-admin/diagnostics')]);setStats(a.stats||{});setDiag(d.diagnostics||{})}catch(e:any){nobinAlert('دسترسی مدیریت',e.message)}finally{setBusy(false)}};
 useEffect(()=>{load()},[]);
 const setWebhook=async()=>{try{await api('/v1/app-admin/bale/set-webhook',{method:'POST'});nobinAlert('انجام شد','وب‌هوک بله مجدداً تنظیم شد.')}catch(e:any){nobinAlert('خطا',e.message)}};
 return <SafeAreaView edges={['bottom']} style={s.root}><ScrollView refreshControl={<RefreshControl refreshing={busy} onRefresh={load}/>} contentContainerStyle={s.wrap}>
  <InternalHeader t={t} title="مدیریت نوبین"  hideSupport/>
  <View style={s.kpis}><Kpi t={t} n={stats.users} label="کاربر"/><Kpi t={t} n={stats.businesses} label="کسب‌وکار"/><Kpi t={t} n={stats.today_bookings} label="رزرو امروز"/><Kpi t={t} n={stats.open_support} label="پشتیبانی باز"/></View>
  <TouchableOpacity style={[s.hero,{backgroundColor:'#173653'}]} onPress={()=>router.push('/admin-businesses')} activeOpacity={.74}><View style={s.heroIcon}><Ionicons name="storefront-outline" size={23} color="#fff"/></View><View style={{flex:1}}><NText weight="bold" style={[s.heroTitle,{color:'#fff'}]}>درخواست‌های کسب‌وکار</NText><NText style={[s.heroSub,{color:'#D2E7FA'}]}>{new Intl.NumberFormat('fa-IR').format(Number(stats.pending_businesses||0))} درخواست منتظر تأیید · مشاهده جزئیات، ویرایش، تأیید یا رد</NText></View><Ionicons name="chevron-back" color={t.muted} size={19}/></TouchableOpacity>
  <TouchableOpacity activeOpacity={.74} style={s.hero} onPress={()=>router.push('/admin-reports')}><View style={s.heroIcon}><Ionicons name="analytics-outline" size={24} color="#fff"/></View><View style={{flex:1}}><NText weight="bold" style={s.heroTitle}>گزارش‌ها و پایش عملکرد سامانه</NText><NText style={s.heroSub}>نصب، فعالیت، کاربران، رزرو، امور مالی و اقدامات مدیریتی</NText></View><Ionicons name="chevron-back" size={18} color={t.muted}/></TouchableOpacity>
  <NText weight="bold" style={s.section}>عملیات مدیریتی</NText>
  <View style={s.menu}>
   <Menu t={t} icon="headset-outline" title="پشتیبانی کاربران" sub="مشاهده و پاسخ مستقیم به تمام گفتگوها" onPress={()=>router.push('/admin-support')}/>
   <Menu t={t} icon="newspaper-outline" title="بلاگ و پیام هدفمند" sub="ارسال سراسری، استانی، شهری یا اختصاصی" onPress={()=>router.push('/admin-posts')}/>
   <Menu t={t} icon="settings-outline" title="تنظیمات و سلامت سیستم" sub={diag.db?'MySQL '+diag.db+' · تنظیمات فنی و بله':'تنظیمات فنی و بله'} onPress={()=>router.push('/admin-system')}/>
  </View>
  <NText weight="bold" style={s.section}>مدیریت داده‌ها</NText>
  <View style={s.grid}>{modules.map(([entity,title,icon,key])=><TouchableOpacity key={entity} activeOpacity={.75} style={s.tile} onPress={()=>router.push({pathname:'/admin-entity',params:{entity}})}><View style={s.tileIcon}><Ionicons name={icon as any} size={21} color={t.accent}/></View><NText weight="semi" style={s.tileTitle}>{title}</NText><NText style={s.tileNum}>{new Intl.NumberFormat('fa-IR').format(Number(stats[key]||0))} رکورد</NText></TouchableOpacity>)}</View>
  <View style={s.hero}><View style={s.heroIcon}><Ionicons name="shield-checkmark" size={24} color="#fff"/></View><View style={{flex:1}}><NText weight="bold" style={s.heroTitle}>وضعیت سرور</NText><NText style={s.heroSub}>{'Backend '+(diag.version||'—')+' · PHP '+(diag.php||'—')+' · '+(diag.storage_writable?'ذخیره‌سازی سالم':'بررسی ذخیره‌سازی')}</NText></View></View>
  <TouchableOpacity style={s.logout} onPress={async()=>{await clearSession();router.replace('/admin-login')}}><Ionicons name="log-out-outline" size={17} color={t.danger}/><NText weight="semi" style={s.logoutT}>خروج از مدیریت</NText></TouchableOpacity>
 </ScrollView></SafeAreaView>
}
function Kpi({t,n,label}:any){return <View style={{flex:1,minWidth:'45%',backgroundColor:t.card,borderWidth:1,borderColor:t.line,borderRadius:15,padding:12}}><NText weight="bold" style={{fontSize:20,color:t.text,textAlign:'right'}}>{new Intl.NumberFormat('fa-IR').format(Number(n||0))}</NText><NText style={{fontSize:12,color:t.muted,textAlign:'right'}}>{label}</NText></View>}
function Menu({t,icon,title,sub,onPress}:any){return <TouchableOpacity onPress={onPress} style={{padding:13,flexDirection:'row-reverse',alignItems:'center',gap:10,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:t.line}}><View style={{width:39,height:39,borderRadius:12,backgroundColor:t.accentSoft,alignItems:'center',justifyContent:'center'}}><Ionicons name={icon} size={19} color={t.accent}/></View><View style={{flex:1}}><NText weight="semi" style={{fontSize:13.5,color:t.text,textAlign:'right'}}>{title}</NText><NText style={{fontSize:10.8,color:t.muted,textAlign:'right',marginTop:2}}>{sub}</NText></View><Ionicons name="chevron-back" size={17} color={t.muted}/></TouchableOpacity>}
const styles=(t:any)=>StyleSheet.create({root:{flex:1,backgroundColor:t.bg},wrap:{padding:16,paddingBottom:40,gap:12},hero:{backgroundColor:t.card,borderWidth:1,borderColor:t.line,borderRadius:18,padding:14,flexDirection:'row-reverse',gap:10,alignItems:'center'},heroIcon:{width:48,height:48,borderRadius:15,backgroundColor:t.accent,alignItems:'center',justifyContent:'center'},heroTitle:{fontSize:16,color:t.text,textAlign:'right'},heroSub:{fontSize:12,color:t.muted,textAlign:'right',marginTop:3},kpis:{flexDirection:'row-reverse',flexWrap:'wrap',gap:8},section:{fontSize:15,color:t.text,textAlign:'right',marginTop:3},logout:{height:44,borderRadius:13,borderWidth:1,borderColor:t.line,backgroundColor:t.card,flexDirection:'row-reverse',gap:6,alignItems:'center',justifyContent:'center'},logoutT:{fontSize:11,color:t.danger},grid:{flexDirection:'row-reverse',flexWrap:'wrap',gap:8},tile:{flexBasis:'46%',flexGrow:1,backgroundColor:t.card,borderWidth:1,borderColor:t.line,borderRadius:16,padding:12,gap:5},tileIcon:{width:38,height:38,borderRadius:12,backgroundColor:t.accentSoft,alignItems:'center',justifyContent:'center'},tileTitle:{fontSize:13,color:t.text,textAlign:'right'},tileNum:{fontSize:12,color:t.muted,textAlign:'right'},menu:{backgroundColor:t.card,borderWidth:1,borderColor:t.line,borderRadius:17,overflow:'hidden'}})
