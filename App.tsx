import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { APP_CONFIG, AGORA_CONFIG } from './src/config/appConfig';

interface VoiceRoom {
  id: string;
  title: string;
  hostName: string;
  topicTag: string;
  listenerCount: number;
  maxSeats: number;
  isLocked: boolean;
  passcode?: string;
}

interface UserProfile {
  id: string;
  username: string;
  age: number;
  gender: string;
  bio: string;
  interests: string[];
  vibeNote: string;
  activeHoursInApp: number;
}

const REQUIRED_HOURS_TO_CREATE_ROOM = APP_CONFIG.requiredHoursToCreateRoom;

const notify = (title: string, message: string) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const INITIAL_USER: UserProfile = {
  id: 'me-1',
  username: 'gece_sesi',
  age: 25,
  gender: 'Belirtilmedi',
  bio: 'Sesli sohbet odaları ve bire bir tanışma • Sade ve samimi',
  interests: ['Müzik', 'Gece Sohbeti', 'Film'],
  vibeNote: 'Kulaklığını tak, odalara uğra 🎧',
  activeHoursInApp: 18,
};

const INITIAL_ROOMS: VoiceRoom[] = [
  {
    id: '1',
    title: 'Gece Kahvesi & Sohbet',
    hostName: 'zeynep_ses',
    topicTag: 'Sohbet',
    listenerCount: 14,
    maxSeats: 20,
    isLocked: false,
  },
  {
    id: '2',
    title: 'Özel Arkadaş Odası (Şifreli)',
    hostName: 'mert_k',
    topicTag: 'Özel Grup',
    listenerCount: 5,
    maxSeats: 10,
    isLocked: true,
    passcode: '1234',
  },
  {
    id: '3',
    title: 'Yeni Tanışanlar / Eşleşme Odası',
    hostName: 'elif_vibe',
    topicTag: 'Tanışma',
    listenerCount: 9,
    maxSeats: 15,
    isLocked: false,
  },
];

const DISCOVER_PROFILES = [
  {
    id: '201',
    username: 'elif_24',
    age: 24,
    gender: 'Kadın',
    bio: 'Sesli sohbet odalarında takılmayı severim • Müzik & Sinema',
    interests: ['Müzik', 'Sinema', 'Kahve'],
    vibeNote: 'Akşamları odalarda oluyorum',
  },
  {
    id: '202',
    username: 'can_27',
    age: 27,
    gender: 'Erkek',
    bio: 'Sohbet odaları ve bire bir sesli tanışma • Coin/seviye derdi yok',
    interests: ['Podcast', 'Teknoloji', 'Sohbet'],
    vibeNote: 'Rahat sohbet arayanlar',
  },
];

export default function App() {
  const [tab, setTab] = useState<'rooms' | 'swipe' | 'profile'>('rooms');
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USER);
  const [rooms, setRooms] = useState<VoiceRoom[]>(INITIAL_ROOMS);
  const [activeRoom, setActiveRoom] = useState<VoiceRoom | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [swipeIndex, setSwipeIndex] = useState<number>(0);

  const [passwordModalRoom, setPasswordModalRoom] = useState<VoiceRoom | null>(null);
  const [enteredPasscode, setEnteredPasscode] = useState<string>('');

  const [createModalVisible, setCreateModalVisible] = useState<boolean>(false);
  const [newRoomTitle, setNewRoomTitle] = useState<string>('');
  const [newRoomTag, setNewRoomTag] = useState<string>('Sohbet');
  const [isPrivateRoom, setIsPrivateRoom] = useState<boolean>(false);
  const [newRoomPasscode, setNewRoomPasscode] = useState<string>('');

  const canCreateRoom = currentUser.activeHoursInApp >= REQUIRED_HOURS_TO_CREATE_ROOM;
  const remainingHours = Math.max(
    0,
    REQUIRED_HOURS_TO_CREATE_ROOM - currentUser.activeHoursInApp
  );

  const currentMatchProfile = DISCOVER_PROFILES[swipeIndex % DISCOVER_PROFILES.length];

  const connectToRoom = (room: VoiceRoom) => {
    setActiveRoom(room);
    setIsMuted(false);
    notify(
      'Odaya Bağlanıldı (Agora)',
      `"${room.title}" odasına ses bağlantısı başlatıldı.`
    );
  };

  const handleRoomPress = (room: VoiceRoom) => {
    if (room.isLocked) {
      setEnteredPasscode('');
      setPasswordModalRoom(room);
      return;
    }
    connectToRoom(room);
  };

  const handleVerifyPasscode = () => {
    if (!passwordModalRoom) return;
    if (enteredPasscode.trim() === (passwordModalRoom.passcode || '')) {
      const target = passwordModalRoom;
      setPasswordModalRoom(null);
      setEnteredPasscode('');
      connectToRoom(target);
    } else {
      notify('Hatalı Şifre', 'Girdiğiniz oda şifresi doğru değil.');
    }
  };

  const handleOpenCreateModal = () => {
    if (!canCreateRoom) {
      notify(
        '24 Saat Süre Şartı',
        `Oda açabilmek için uygulamada en az ${REQUIRED_HOURS_TO_CREATE_ROOM} saat süre geçirmiş olmalısın. Kalan süre: ${remainingHours} saat.`
      );
      return;
    }
    setCreateModalVisible(true);
  };

  const handleCreateRoom = () => {
    if (!newRoomTitle.trim()) {
      notify('Eksik Bilgi', 'Lütfen bir oda başlığı gir.');
      return;
    }
    if (isPrivateRoom && newRoomPasscode.trim().length < 4) {
      notify('Şifre Gerekli', 'Şifreli oda için en az 4 haneli bir şifre gir.');
      return;
    }

    const created: VoiceRoom = {
      id: String(Date.now()),
      title: newRoomTitle.trim(),
      hostName: currentUser.username,
      topicTag: newRoomTag.trim() || 'Sohbet',
      listenerCount: 1,
      maxSeats: 20,
      isLocked: isPrivateRoom,
      passcode: isPrivateRoom ? newRoomPasscode.trim() : undefined,
    };

    setRooms((prev) => [created, ...prev]);
    setNewRoomTitle('');
    setNewRoomPasscode('');
    setIsPrivateRoom(false);
    setCreateModalVisible(false);
    connectToRoom(created);
  };

  const handlePrivateCall = (username: string) => {
    notify(
      'Bire Bir Sesli Arama (Agora)',
      `${username} ile özel sesli kanal açılıyor... (${AGORA_CONFIG.provider.toUpperCase()})`
    );
  };

  const renderRoomItem = ({ item }: { item: VoiceRoom }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleRoomPress(item)}
      activeOpacity={0.85}
    >
      <View style={styles.rowBetween}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.topicTag}</Text>
        </View>
        <Text style={styles.metaText}>
          {item.isLocked ? '🔒 Şifreli' : '🔓 Açık'} • {item.listenerCount}/{item.maxSeats}
        </Text>
      </View>

      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.subText}>Oda Sahibi: @{item.hostName}</Text>

      <View style={[styles.rowBetween, { marginTop: 12 }]}>
        <Text style={styles.subText}>Çoklu Sesli Oda</Text>
        <View style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>
            {item.isLocked ? 'Şifre Gir & Katıl' : 'Odaya Gir'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0C10" />

      <View style={styles.header}>
        <Text style={styles.logo}>{APP_CONFIG.appName}</Text>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'rooms' && styles.tabBtnActive]}
            onPress={() => setTab('rooms')}
          >
            <Text style={[styles.tabText, tab === 'rooms' && styles.tabTextActive]}>
              Odalar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'swipe' && styles.tabBtnActive]}
            onPress={() => setTab('swipe')}
          >
            <Text style={[styles.tabText, tab === 'swipe' && styles.tabTextActive]}>
              Eşleş
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'profile' && styles.tabBtnActive]}
            onPress={() => setTab('profile')}
          >
            <Text style={[styles.tabText, tab === 'profile' && styles.tabTextActive]}>
              Profil
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'rooms' && (
        <View style={styles.flex1}>
          <View style={styles.topActionBar}>
            <Text style={styles.ruleInfo}>
              Oda Açma: {currentUser.activeHoursInApp}/{REQUIRED_HOURS_TO_CREATE_ROOM} saat
              {!canCreateRoom ? ` (${remainingHours}s kaldı)` : ' (Aktif)'}
            </Text>
            <TouchableOpacity
              style={[styles.createBtn, !canCreateRoom && styles.createBtnDisabled]}
              onPress={handleOpenCreateModal}
            >
              <Text style={styles.createBtnText}>+ Oda Aç</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={rooms}
            keyExtractor={(item) => item.id}
            renderItem={renderRoomItem}
            contentContainerStyle={styles.listPadding}
          />
        </View>
      )}

      {tab === 'swipe' && (
        <View style={styles.swipeContainer}>
          <View style={styles.matchCard}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {currentMatchProfile.age} • {currentMatchProfile.gender}
              </Text>
            </View>
            <Text style={styles.matchName}>@{currentMatchProfile.username}</Text>
            <Text style={styles.matchBio}>{currentMatchProfile.bio}</Text>
            <Text style={styles.vibeText}>“{currentMatchProfile.vibeNote}”</Text>

            <View style={styles.chipsRow}>
              {currentMatchProfile.interests.map((tag) => (
                <View key={tag} style={styles.chip}>
                  <Text style={styles.chipText}>{tag}</Text>
                </View>
              ))}
            </View>

            <View style={styles.swipeActions}>
              <TouchableOpacity
                style={styles.passCircle}
                onPress={() => setSwipeIndex((i) => i + 1)}
              >
                <Text style={styles.symbolText}>✕</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => handlePrivateCall(currentMatchProfile.username)}
              >
                <Text style={styles.callBtnText}>Bire Bir Sesli Ara</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.likeCircle}
                onPress={() => {
                  notify('Beğenildi', `@${currentMatchProfile.username} beğenildi.`);
                  setSwipeIndex((i) => i + 1);
                }}
              >
                <Text style={styles.symbolText}>♥</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {tab === 'profile' && (
        <View style={styles.listPadding}>
          <View style={styles.card}>
            <Text style={styles.matchName}>@{currentUser.username}</Text>
            <Text style={styles.subText}>
              {currentUser.age} yaş • {currentUser.gender}
            </Text>
            <Text style={[styles.matchBio, { marginTop: 10 }]}>{currentUser.bio}</Text>
            <Text style={styles.vibeText}>Ses Notu: “{currentUser.vibeNote}”</Text>

            <View style={styles.chipsRow}>
              {currentUser.interests.map((item) => (
                <View key={item} style={styles.chip}>
                  <Text style={styles.chipText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.divider} />

            <Text style={styles.ruleInfo}>
              Uygulama Süresi: {currentUser.activeHoursInApp} / {REQUIRED_HOURS_TO_CREATE_ROOM} saat
            </Text>
            <Text style={styles.subText}>
              R seviyesi, karizma, zenginlik, coin ve hediye sistemi kapalıdır.
            </Text>

            {!canCreateRoom && (
              <TouchableOpacity
                style={[styles.secondaryBtn, { marginTop: 14 }]}
                onPress={() =>
                  setCurrentUser((prev) => ({
                    ...prev,
                    activeHoursInApp: 24,
                  }))
                }
              >
                <Text style={styles.secondaryBtnText}>
                  (Test) Süreyi 24 Saate Tamamla & Oda Açmayı Aç
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {activeRoom && (
        <View style={styles.activeBar}>
          <View style={styles.flex1}>
            <Text style={styles.activeTitle} numberOfLines={1}>
              Sesli Oda: {activeRoom.title}
            </Text>
            <Text style={styles.activeSub}>
              {isMuted ? 'Mikrofon Kapalı' : 'Mikrofon Açık'} • Agora Ses Aktif
            </Text>
          </View>
          <TouchableOpacity
            style={styles.muteBtn}
            onPress={() => setIsMuted((m) => !m)}
          >
            <Text style={styles.muteBtnText}>{isMuted ? 'Aç' : 'Sustur'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.leaveBtn}
            onPress={() => setActiveRoom(null)}
          >
            <Text style={styles.leaveBtnText}>Çık</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={!!passwordModalRoom}
        transparent
        animationType="fade"
        onRequestClose={() => setPasswordModalRoom(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Şifreli Oda</Text>
            <Text style={styles.subText}>
              "{passwordModalRoom?.title}" odasına girmek için şifreyi yaz:
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Oda şifresi (örn. 1234)"
              placeholderTextColor="#6B7280"
              secureTextEntry
              value={enteredPasscode}
              onChangeText={setEnteredPasscode}
            />
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setPasswordModalRoom(null)}
              >
                <Text style={styles.secondaryBtnText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyPasscode}>
                <Text style={styles.primaryBtnText}>Giriş Yap</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={createModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Yeni Sesli Oda Aç</Text>
            <TextInput
              style={styles.input}
              placeholder="Oda başlığı"
              placeholderTextColor="#6B7280"
              value={newRoomTitle}
              onChangeText={setNewRoomTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Konu etiketi (Sohbet, Müzik, Oyun...)"
              placeholderTextColor="#6B7280"
              value={newRoomTag}
              onChangeText={setNewRoomTag}
            />

            <TouchableOpacity
              style={styles.lockToggleRow}
              onPress={() => setIsPrivateRoom((v) => !v)}
            >
              <Text style={styles.lockToggleText}>
                {isPrivateRoom ? '🔒 Şifreli Oda: AÇIK' : '🔓 Şifreli Oda: KAPALI'}
              </Text>
            </TouchableOpacity>

            {isPrivateRoom && (
              <TextInput
                style={styles.input}
                placeholder="Oda şifresi belirle (en az 4 karakter)"
                placeholderTextColor="#6B7280"
                value={newRoomPasscode}
                onChangeText={setNewRoomPasscode}
              />
            )}

            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setCreateModalVisible(false)}
              >
                <Text style={styles.secondaryBtnText}>Vazgeç</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateRoom}>
                <Text style={styles.primaryBtnText}>Odayı Başlat</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0C10', maxWidth: 480, width: '100%', alignSelf: 'center' },
  flex1: { flex: 1 },
  header: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F222A',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: { color: '#A855F7', fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  tabs: { flexDirection: 'row', backgroundColor: '#161820', borderRadius: 18, padding: 3 },
  tabBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  tabBtnActive: { backgroundColor: '#7E22CE' },
  tabText: { color: '#9CA3AF', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#FFFFFF' },
  topActionBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#161820',
  },
  ruleInfo: { color: '#E5E7EB', fontSize: 12, fontWeight: '600' },
  createBtn: {
    backgroundColor: '#9333EA',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
  },
  createBtnDisabled: { backgroundColor: '#27272A' },
  createBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  listPadding: { padding: 16 },
  card: {
    backgroundColor: '#15171F',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#232734',
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#271B3B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  badgeText: { color: '#C084FC', fontSize: 12, fontWeight: '700' },
  metaText: { color: '#9CA3AF', fontSize: 12 },
  cardTitle: { color: '#F9FAFB', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  subText: { color: '#9CA3AF', fontSize: 13 },
  primaryBtn: {
    backgroundColor: '#9333EA',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  secondaryBtn: {
    backgroundColor: '#1F2430',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryBtnText: { color: '#E2E8F0', fontWeight: '600', fontSize: 12 },
  swipeContainer: { flex: 1, justifyContent: 'center', padding: 18 },
  matchCard: {
    backgroundColor: '#15171F',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#272B3A',
  },
  matchName: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginBottom: 6 },
  matchBio: { color: '#D1D5DB', fontSize: 14, lineHeight: 20, marginBottom: 10 },
  vibeText: { color: '#C084FC', fontSize: 13, fontStyle: 'italic', marginBottom: 14 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: {
    backgroundColor: '#1E2230',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  chipText: { color: '#D1D5DB', fontSize: 12 },
  swipeActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  passCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1F222D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  likeCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#9333EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  callBtnText: { color: '#F8FAFC', fontWeight: '700', fontSize: 13 },
  symbolText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#232734', marginVertical: 14 },
  activeBar: {
    backgroundColor: '#1E162B',
    borderTopWidth: 1,
    borderTopColor: '#581C87',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeTitle: { color: '#F3E8FF', fontWeight: '700', fontSize: 13 },
  activeSub: { color: '#C084FC', fontSize: 11 },
  muteBtn: {
    backgroundColor: '#312E81',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  muteBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  leaveBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  leaveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#15171F',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2D3244',
    gap: 12,
  },
  input: {
    backgroundColor: '#0E1016',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#272C3A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  lockToggleRow: {
    backgroundColor: '#1C1F2B',
    padding: 12,
    borderRadius: 12,
  },
  lockToggleText: { color: '#E9D5FF', fontWeight: '700', fontSize: 13 },
});
