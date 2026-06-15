import { useEffect, useState } from 'react'
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  View,
  Image,
  Modal,
  ScrollView
} from 'react-native'
import { supabase } from '../services/supabase'
import { imagensPersonagens } from '../data/imagensPersonagens'
import { geralStatus } from '../data/geralStatus'

export default function PersonagensScreen() {
  const [personagens, setPersonagens] = useState([])
  const [profile, setProfile] = useState(null)

  const [nome, setNome] = useState('')
  const [elemento, setElemento] = useState('')
  const [classe, setClasse] = useState('')
  const [descricao, setDescricao] = useState('')
  const [status, setStatus] = useState('publico')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [personagemEditando, setPersonagemEditando] = useState(null)
  const [statusAberto, setStatusAberto] = useState(null)

  useEffect(() => {
    buscarPerfil()
    listarPersonagens()
  }, [])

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

  async function listarPersonagens() {
    const { data, error } = await supabase
      .from('personagens')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setPersonagens(data || [])
  }

  function limparFormulario() {
    setNome('')
    setElemento('')
    setClasse('')
    setDescricao('')
    setStatus('publico')
    setPersonagemEditando(null)
  }

  function cancelarEdicao() {
    limparFormulario()
    setMostrarFormulario(false)
  }

  async function criarPersonagem() {
    if (!nome) {
      Alert.alert('Erro', 'Informe o nome do personagem')
      return
    }

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('personagens')
      .insert({
        nome,
        elemento,
        classe,
        descricao,
        status,
        criado_por: userData.user.id
      })

    if (error) {
      Alert.alert('Erro ao criar personagem', error.message)
      return
    }

    limparFormulario()
    setMostrarFormulario(false)
    listarPersonagens()
  }

  function iniciarEdicao(item) {
    setPersonagemEditando(item)
    setNome(item.nome || '')
    setElemento(item.elemento || '')
    setClasse(item.classe || '')
    setDescricao(item.descricao || '')
    setStatus(item.status || 'publico')
    setMostrarFormulario(true)
  }

  async function salvarEdicao() {
    if (!personagemEditando) return

    if (!nome) {
      Alert.alert('Erro', 'Informe o nome do personagem')
      return
    }

    const { error } = await supabase
      .from('personagens')
      .update({
        nome,
        elemento,
        classe,
        descricao,
        status
      })
      .eq('id', personagemEditando.id)

    if (error) {
      Alert.alert('Erro ao editar personagem', error.message)
      return
    }

    limparFormulario()
    setMostrarFormulario(false)
    listarPersonagens()
  }

  async function excluirPersonagem(id) {
    const { error } = await supabase
      .from('personagens')
      .delete()
      .eq('id', id)

    if (error) {
      Alert.alert('Erro ao excluir', error.message)
      return
    }

    listarPersonagens()
  }

  function buscarImagem(nomePersonagem) {
    return imagensPersonagens[nomePersonagem]
  }

  function abrirStatusPersonagem(nomePersonagem) {
    const status = geralStatus.personagens[nomePersonagem]

    if (!status) {
      Alert.alert('Status', 'Status detalhado ainda não cadastrado.')
      return
    }

    setStatusAberto(status)
  }

  return (
    <>
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.conteudo}
        data={personagens}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <Text style={styles.titulo}>Personagens</Text>

            {profile?.role === 'mestre' && (
              <>
                <TouchableOpacity
                  style={styles.botao}
                  onPress={() => {
                    if (mostrarFormulario) {
                      cancelarEdicao()
                    } else {
                      limparFormulario()
                      setMostrarFormulario(true)
                    }
                  }}
                >
                  <Text style={styles.textoBotao}>
                    {mostrarFormulario ? 'Fechar formulário' : '+ Novo personagem'}
                  </Text>
                </TouchableOpacity>

                {mostrarFormulario && (
                  <View style={styles.card}>
                    <Text style={styles.cardTitulo}>
                      {personagemEditando ? 'Editar personagem' : 'Cadastrar personagem'}
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Nome"
                      value={nome}
                      onChangeText={setNome}
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Elemento"
                      value={elemento}
                      onChangeText={setElemento}
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Classe"
                      value={classe}
                      onChangeText={setClasse}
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

                    {personagemEditando ? (
                      <>
                        <TouchableOpacity style={styles.botao} onPress={salvarEdicao}>
                          <Text style={styles.textoBotao}>Salvar alterações</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.botaoCancelar} onPress={cancelarEdicao}>
                          <Text style={styles.textoBotaoClaro}>Cancelar edição</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <TouchableOpacity style={styles.botao} onPress={criarPersonagem}>
                        <Text style={styles.textoBotao}>Criar Personagem</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </>
            )}
          </>
        }
        renderItem={({ item }) => {
          const imagem = buscarImagem(item.nome)

          return (
            <View style={styles.item}>
              {imagem ? (
                <TouchableOpacity onPress={() => abrirStatusPersonagem(item.nome)}>
                  <Image source={imagem} style={styles.imagem} />
                </TouchableOpacity>
              ) : (
                <View style={styles.semImagem}>
                  <Text style={styles.semImagemTexto}>Sem imagem local</Text>
                </View>
              )}

              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.info}>Elemento: {item.elemento || 'Não informado'}</Text>
              <Text style={styles.info}>Classe: {item.classe || 'Não informado'}</Text>
              <Text style={styles.info}>Status: {item.status}</Text>

              {item.descricao ? (
                <Text style={styles.descricao}>{item.descricao}</Text>
              ) : null}

              {profile?.role === 'mestre' && (
                <>
                  <TouchableOpacity
                    style={styles.botaoEditar}
                    onPress={() => iniciarEdicao(item)}
                  >
                    <Text style={styles.textoBotaoClaro}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoExcluir}
                    onPress={() => excluirPersonagem(item.id)}
                  >
                    <Text style={styles.textoBotaoClaro}>Excluir</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )
        }}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum personagem cadastrado ainda.</Text>
        }
      />

      <Modal visible={!!statusAberto} transparent animationType="fade">
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitulo}>{statusAberto?.nome}</Text>
              <Text style={styles.modalSubtitulo}>
                {statusAberto?.estrelas} • {statusAberto?.elemento} • {statusAberto?.classe}
              </Text>

              <Text style={styles.modalSecao}>Equipamento</Text>
              <Text style={styles.modalTexto}>{statusAberto?.equipamento}</Text>

              <Text style={styles.modalSecao}>Atributos</Text>
              {statusAberto?.atributos?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <Text style={styles.modalSecao}>Buffs</Text>
              {statusAberto?.partyBuffs?.map((item, index) => (
                <Text key={index} style={styles.modalTexto}>{item}</Text>
              ))}

              <TouchableOpacity
                style={styles.botaoFechar}
                onPress={() => setStatusAberto(null)}
              >
                <Text style={styles.textoBotaoClaro}>Fechar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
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
  botaoEditar: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoExcluir: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoCancelar: {
    backgroundColor: '#6b7280',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10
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
  imagem: {
    width: 96,
    height: 96,
    borderRadius: 14,
    marginBottom: 10,
    alignSelf: 'center'
  },
  semImagem: {
    width: 96,
    height: 96,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center'
  },
  semImagemTexto: {
    color: '#374151',
    fontSize: 12,
    textAlign: 'center'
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
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20
  },
  modalCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    maxHeight: '85%'
  },
  modalTitulo: {
    color: '#f5c542',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  modalSubtitulo: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8
  },
  modalSecao: {
    color: '#60a5fa',
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4
  },
  modalTexto: {
    color: '#e5e7eb',
    marginBottom: 4
  },
  botaoFechar: {
    backgroundColor: '#b91c1c',
    padding: 12,
    borderRadius: 8,
    marginTop: 16
  }
})