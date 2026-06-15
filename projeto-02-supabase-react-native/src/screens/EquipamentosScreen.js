import { useEffect, useState } from 'react'
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  View,
  Image
} from 'react-native'
import { supabase } from '../services/supabase'
import { imagensEquipamentos } from '../data/imagensEquipamentos'

export default function EquipamentosScreen() {
  const [equipamentos, setEquipamentos] = useState([])
  const [profile, setProfile] = useState(null)

  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState('arma')
  const [imagemKey, setImagemKey] = useState('arma1')
  const [descricao, setDescricao] = useState('')
  const [status, setStatus] = useState('publico')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  useEffect(() => {
    buscarPerfil()
    listarEquipamentos()
  }, [])

function imagensDoTipo() {
  if (tipo === 'arma') {
    return Array.from({ length: 34 }, (_, index) => `arma${index + 1}`)
  }

  if (tipo === 'escudo') {
    return Array.from({ length: 4 }, (_, index) => `escudo${index + 1}`)
  }

  return Array.from({ length: 12 }, (_, index) => `acessorio${index + 1}`)
}
  function mudarTipo(novoTipo) {
    setTipo(novoTipo)

    if (novoTipo === 'arma') setImagemKey('arma1')
    if (novoTipo === 'escudo') setImagemKey('escudo1')
    if (novoTipo === 'acessorio') setImagemKey('acessorio1')
  }

  async function buscarPerfil() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) return

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    setProfile(data)
  }

  async function listarEquipamentos() {
    const { data, error } = await supabase
      .from('equipamentos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setEquipamentos(data || [])
  }

  async function criarEquipamento() {
    if (!nome) {
      Alert.alert('Erro', 'Informe o nome do equipamento')
      return
    }

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('equipamentos')
      .insert({
        nome,
        tipo,
        imagem_key: imagemKey,
        descricao,
        status,
        criado_por: userData.user.id
      })

    if (error) {
      Alert.alert('Erro ao criar equipamento', error.message)
      return
    }

    setNome('')
    setTipo('arma')
    setImagemKey('arma1')
    setDescricao('')
    setStatus('publico')
    setMostrarFormulario(false)

    listarEquipamentos()
  }

  async function excluirEquipamento(id) {
    const { error } = await supabase
      .from('equipamentos')
      .delete()
      .eq('id', id)

    if (error) {
      Alert.alert('Erro ao excluir', error.message)
      return
    }

    listarEquipamentos()
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      data={equipamentos}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <>
          <Text style={styles.titulo}>Equipamentos</Text>

          {profile?.role === 'mestre' && (
            <>
              <TouchableOpacity
                style={styles.botao}
                onPress={() => setMostrarFormulario(!mostrarFormulario)}
              >
                <Text style={styles.textoBotao}>
                  {mostrarFormulario ? 'Fechar formulário' : '+ Novo equipamento'}
                </Text>
              </TouchableOpacity>

              {mostrarFormulario && (
                <View style={styles.card}>
                  <Text style={styles.cardTitulo}>Cadastrar equipamento</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Nome do equipamento"
                    value={nome}
                    onChangeText={setNome}
                  />

                  <Text style={styles.label}>Tipo</Text>

                  <View style={styles.linha}>
                    <TouchableOpacity
                      style={[styles.opcao, tipo === 'arma' && styles.opcaoSelecionada]}
                      onPress={() => mudarTipo('arma')}
                    >
                      <Text style={styles.textoOpcao}>Arma</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.opcao, tipo === 'escudo' && styles.opcaoSelecionada]}
                      onPress={() => mudarTipo('escudo')}
                    >
                      <Text style={styles.textoOpcao}>Escudo</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.opcao, tipo === 'acessorio' && styles.opcaoSelecionada]}
                      onPress={() => mudarTipo('acessorio')}
                    >
                      <Text style={styles.textoOpcao}>Acessório</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.label}>Imagem</Text>

                  <FlatList
                    data={imagensDoTipo()}
                    keyExtractor={(item) => item}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.imagemOpcao,
                          imagemKey === item && styles.imagemSelecionada
                        ]}
                        onPress={() => setImagemKey(item)}
                      >
                        <Image
                          source={imagensEquipamentos[item]}
                          style={styles.imagemMini}
                        />
                      </TouchableOpacity>
                    )}
                  />

                  <TextInput
                    style={[styles.input, styles.inputDescricao]}
                    placeholder="Descrição"
                    value={descricao}
                    onChangeText={setDescricao}
                    multiline
                  />

                  <TouchableOpacity
                    style={styles.botaoStatus}
                    onPress={() => setStatus(status === 'publico' ? 'privado' : 'publico')}
                  >
                    <Text style={styles.textoBotaoClaro}>Status: {status}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.botao} onPress={criarEquipamento}>
                    <Text style={styles.textoBotao}>Criar Equipamento</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          {item.imagem_key && imagensEquipamentos[item.imagem_key] ? (
            <Image
              source={imagensEquipamentos[item.imagem_key]}
              style={styles.imagem}
            />
          ) : null}

          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.info}>Tipo: {item.tipo}</Text>
          <Text style={styles.info}>Status: {item.status}</Text>

          {item.descricao ? (
            <Text style={styles.descricao}>{item.descricao}</Text>
          ) : null}

          {profile?.role === 'mestre' && (
            <TouchableOpacity
              style={styles.botaoExcluir}
              onPress={() => excluirEquipamento(item.id)}
            >
              <Text style={styles.textoBotaoClaro}>Excluir</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      ListEmptyComponent={
        <Text style={styles.vazio}>Nenhum equipamento cadastrado ainda.</Text>
      }
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101820'
  },
  conteudo: {
    padding: 16,
    paddingBottom: 40
  },
  titulo: {
    fontSize: 28,
    color: '#f5c542',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16
  },
  card: {
    backgroundColor: '#1f2937',
    padding: 14,
    borderRadius: 10,
    marginTop: 12,
    marginBottom: 16
  },
  cardTitulo: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10
  },
  label: {
    color: '#fff',
    marginBottom: 8,
    fontWeight: 'bold'
  },
  linha: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10
  },
  opcao: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 8,
    flex: 1
  },
  opcaoSelecionada: {
    backgroundColor: '#f5c542'
  },
  textoOpcao: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  imagemOpcao: {
    backgroundColor: '#111827',
    padding: 8,
    borderRadius: 10,
    marginRight: 10,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#111827'
  },
  imagemSelecionada: {
    borderColor: '#f5c542'
  },
  imagemMini: {
    width: 60,
    height: 60,
    resizeMode: 'contain'
  },
  imagem: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 10
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  inputDescricao: {
    minHeight: 80,
    textAlignVertical: 'top'
  },
  botao: {
    backgroundColor: '#f5c542',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  botaoStatus: {
    backgroundColor: '#374151',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  botaoExcluir: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  textoBotao: {
    color: '#101820',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  textoBotaoClaro: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  item: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },
  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#101820',
    textAlign: 'center'
  },
  info: {
    color: '#374151',
    marginTop: 4
  },
  descricao: {
    color: '#111827',
    marginTop: 8
  },
  vazio: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20
  }
})