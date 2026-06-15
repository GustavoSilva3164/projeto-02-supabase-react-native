import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { supabase } from '../services/supabase'

export default function MestreHomeScreen({ navigation }) {
  async function sair() {
    await supabase.auth.signOut()
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Painel do Mestre</Text>
      <Text style={styles.texto}>Você está logado como administrador.</Text>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Personagens')}>
        <Text style={styles.textoBotao}>Gerenciar Personagens</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Equipamentos')}>
        <Text style={styles.textoBotao}>Gerenciar Equipamentos</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Builds')}>
        <Text style={styles.textoBotao}>Gerenciar Builds</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Composicoes')}>
        <Text style={styles.textoBotao}>Gerenciar Composições</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Usuarios')}>
        <Text style={styles.textoBotao}>Gerenciar Usuários</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Denuncias')}>
       <Text style={styles.textoBotao}>Ver Denúncias</Text>
      </TouchableOpacity>

     <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Perfil')}>
       <Text style={styles.textoBotao}>Meu Perfil</Text>
     </TouchableOpacity>

      <TouchableOpacity style={styles.botaoSair} onPress={sair}>
        <Text style={styles.textoBotao}>Sair</Text>
      </TouchableOpacity>

    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#101820', padding: 24, justifyContent: 'center' },
  titulo: { fontSize: 30, color: '#f5c542', fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  texto: { color: '#fff', textAlign: 'center', marginBottom: 24 },
  botao: { backgroundColor: '#f5c542', padding: 14, borderRadius: 8, marginBottom: 12 },
  botaoSair: { backgroundColor: '#b91c1c', padding: 14, borderRadius: 8, marginTop: 12 },
  textoBotao: { color: '#101820', textAlign: 'center', fontWeight: 'bold' }
})